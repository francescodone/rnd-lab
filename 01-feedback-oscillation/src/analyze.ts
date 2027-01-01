/** Rebuilds every run of a pilot sample and checks the go/no-go conditions. Usage: node src/analyze.ts [sample|check-sample] */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { mapLimit, patientFetch } from './dataset.ts';
import { interval } from './interval.ts';
import { applyPatch, isSource, normalize, replay, touchedPaths, type Files, type Message, type Replay } from './replay.ts';
import { findAllReturns, findLooseReturns } from './returns.ts';

interface SampledRun { framework: string; model: string; instance: string; repo: string; run: string; resolved: number; baseCommit: string | null }

const name = process.argv[2] ?? 'sample';
const { runs } = JSON.parse(readFileSync(`pilot/${name}.json`, 'utf8')) as { runs: SampledRun[] };
mkdirSync('data/base', { recursive: true });

async function originalFile(run: SampledRun, path: string): Promise<string | null> {
  const cached = `data/base/${run.repo.replace('/', '__')}@${run.baseCommit!.slice(0, 12)}__${path.replaceAll('/', '~')}`.slice(0, 240).concat('.json');
  if (existsSync(cached)) { const { content } = JSON.parse(readFileSync(cached, 'utf8')); return content; }
  const response = await patientFetch(`https://raw.githubusercontent.com/${run.repo}/${run.baseCommit}/${path.split('/').map(encodeURIComponent).join('/')}`);
  if (!response.ok && response.status !== 404) throw new Error(`${response.status} for ${run.repo}/${path}`);
  const content = response.ok ? await response.text() : null;
  writeFileSync(cached, JSON.stringify({ content }));
  return content;
}

/** Compares the rebuilt code with the final patch recorded in the dataset. */
function finalMatches(result: Replay, patch: string, base: Files): { ok: boolean; reason: string } {
  const sourceParts = patch.split(/^(?=diff --git )/m).filter((part) => isSource(/^diff --git a\/.+? b\/(.+)$/m.exec(part)?.[1] ?? '', base));
  const expected = applyPatch(sourceParts.join(''), base);
  if (!expected) return { ok: false, reason: 'final patch does not fit the original files' };
  const patched = new Set([...patch.matchAll(/^diff --git a\/.+? b\/(.+)$/gm)].map((match) => match[1]!));
  for (const path of new Set([...result.final.keys(), ...expected.keys()])) {
    if (!isSource(path, base)) continue;
    const rebuilt = result.final.get(path) ?? null;
    const recorded = expected.get(path) ?? null;
    if (base.get(path) == null && !patched.has(path)) continue; // untracked or ignored by git
    if ((rebuilt === null ? null : normalize(rebuilt)) !== (recorded === null ? null : normalize(recorded))) return { ok: false, reason: `different: ${path}` };
  }
  return { ok: true, reason: '' };
}

const results = await mapLimit(runs, 4, async (run) => {
  const { messages, finalPatch } = JSON.parse(readFileSync(`data/runs/${run.run}.json`, 'utf8')) as { messages: Message[]; finalPatch: string };
  const paths = touchedPaths(messages);
  for (const match of finalPatch.matchAll(/^diff --git a\/(.+?) b\/(.+)$/gm)) { paths.add(match[1]!); paths.add(match[2]!); }
  const wanted = [...paths].filter((path) => !/(^|\/)node_modules\//.test(path) && !/[*?{}$`\s]/.test(path));
  const base: Files = new Map(await mapLimit(wanted, 4, async (path) => [path, run.baseCommit ? await originalFile(run, path) : null] as const));
  const result = replay(messages, base, !['opencode', 'minisweagent'].includes(run.framework));
  const match = finalMatches(result, finalPatch, base);
  const rebuilt = match.ok && result.inconsistent.length === 0;
  const rejected = result.tests.some(({ outcome }) => outcome === 'fail' || outcome === 'error');
  const distinct = new Set(result.states.map(({ hash }) => hash)).size;
  return {
    run: run.run, framework: run.framework, model: run.model, instance: run.instance, repo: run.repo, resolved: run.resolved,
    messages: messages.length, rebuilt, reason: match.reason || result.inconsistent[0] || '',
    unmodeled: result.unmodeled, states: result.states.length, distinct,
    tests: result.tests.length, unclear: result.tests.filter(({ outcome }) => outcome === 'unclear').length,
    eligible: rebuilt && distinct >= 2 && rejected,
    returns: findAllReturns(result), loose: findLooseReturns(result, base),
  };
});
writeFileSync(`pilot/${name.replace('sample', 'results')}.json`, `${JSON.stringify(results, null, 1)}\n`);

type Result = (typeof results)[number];
const share = (part: number, whole: number) => (whole ? `${part}/${whole} (${Math.round((100 * part) / whole)}%)` : '0/0');
const row = (group: string, members: Result[]) => {
  const eligible = members.filter((run) => run.eligible);
  return {
    group,
    rebuilt: share(members.filter((run) => run.rebuilt).length, members.length),
    'rebuilt, all writes understood': share(members.filter((run) => run.rebuilt && !run.unmodeled.length).length, members.length),
    'unclear tests': share(members.reduce((sum, run) => sum + run.unclear, 0), members.reduce((sum, run) => sum + run.tests, 0)),
    eligible: eligible.length,
    'strict as planned': eligible.filter((run) => run.returns.some(({ kind, rejectedBy }) => kind === 'strict' && rejectedBy === 'tests')).length,
    'strict corrected': eligible.filter((run) => run.returns.some(({ kind, stash, rejectedBy }) => kind === 'strict' && !stash && rejectedBy)).length,
    'any return to changed code': members.filter((run) => run.rebuilt && run.returns.some(({ kind, stash }) => kind === 'strict' && !stash)).length,
    undo: eligible.filter((run) => run.returns.some(({ kind, stash, rejectedBy }) => kind === 'full undo' && !stash && rejectedBy)).length,
    loose: eligible.filter((run) => run.loose.length).length,
  };
};
console.table([...Object.entries(Object.groupBy(results, (run) => run.framework)).map(([name, members]) => row(name, members!)), row('all', results)]);
console.log('Why runs could not be rebuilt:');
console.table(Object.entries(Object.groupBy(results.filter((run) => !run.rebuilt), (run) => run.reason.replace(/:.*$/, '').replace(/^step \d+/, 'edit does not fit')))
  .map(([reason, members]) => ({ reason, runs: members!.length, 'with unread writes': members!.filter((run) => run.unmodeled.length).length })));

const withEdits = results.filter((run) => run.framework !== 'minisweagent');
const eligibleRuns = withEdits.filter((run) => run.eligible);
const isStrict = ({ kind, stash, rejectedBy }: Result['returns'][number]) => kind === 'strict' && !stash && rejectedBy !== null;
const returning = eligibleRuns.filter((run) => run.returns.some(isStrict));
console.log('Without mini-SWE-agent:');
console.log('  rebuilt           ', interval(withEdits.filter((run) => run.rebuilt).length, withEdits.length));
console.log('  eligible          ', interval(eligibleRuns.length, withEdits.length));
console.log('  strict return     ', interval(returning.length, eligibleRuns.length));
console.log('  solved, eligible  ', interval(eligibleRuns.filter((run) => run.resolved).length, eligibleRuns.length));
console.log('Returns to read by hand:');
for (const run of withEdits.filter((member) => member.rebuilt)) {
  for (const found of run.returns.filter(({ kind, stash }) => kind === 'strict' && !stash)) {
    console.log(`  ${run.run.slice(0, 8)} ${run.framework} solved=${run.resolved} first ${found.firstSeen}, rejected ${found.rejectedAt ?? '-'} by ${found.rejectedBy ?? '-'}, back at ${found.step} of ${run.messages} (${found.via})`);
  }
}
