/** Combines both pilot samples with the verdicts of the hand check and prints the numbers used in docs/pilot.md. */
import { readFileSync } from 'node:fs';
import { interval } from './interval.ts';
import { seededRandom } from './random.ts';
import type { Return } from './returns.ts';

interface Result { run: string; framework: string; model: string; repo: string; unclear: number; tests: number; resolved: number; messages: number; rebuilt: boolean; eligible: boolean; returns: Return[] }
interface Verdict { run: string; confirmed: number[]; cause?: string }
const load = <T>(name: string) => JSON.parse(readFileSync(`pilot/${name}.json`, 'utf8')) as T;

// TypeScript runs with a known outcome in the dataset, minus the 240 per framework used here.
const LEFT = { claudecode: 12641 - 240, opencode: 13240 - 240, openhands: 28959 - 240, sweagent: 28043 - 240 };

const verdicts = new Map(load<Verdict[]>('hand-check').map((verdict) => [verdict.run, verdict]));
const runs = [...load<Result[]>('results'), ...load<Result[]>('check-results')].filter(({ framework }) => framework in LEFT);
const eligible = runs.filter((run) => run.eligible);
const detectedReturns = (run: Result) => run.returns.filter(({ kind, stash, rejectedBy }) => kind === 'strict' && !stash && rejectedBy !== null);
const detected = eligible.filter((run) => detectedReturns(run).length);
const verdict = (run: Result) => {
  const found = verdicts.get(run.run.slice(0, 8));
  if (!found) throw new Error(`No verdict for ${run.run}`);
  return found;
};
for (const run of detected) for (const step of verdict(run).confirmed) if (!detectedReturns(run).some((entry) => entry.step === step)) throw new Error(`${run.run}: step ${step} was not detected`);
if (detected.length !== verdicts.size) throw new Error('Some verdicts belong to no detected run');
const confirmed = detected.filter((run) => verdict(run).confirmed.length);

console.log('rebuilt                 ', interval(runs.filter((run) => run.rebuilt).length, runs.length));
console.log('detected, of eligible   ', interval(detected.length, eligible.length));
console.log('confirmed, of detected  ', interval(confirmed.length, detected.length));
console.log('  counted per return    ', interval(confirmed.reduce((sum, run) => sum + verdict(run).confirmed.length, 0), detected.reduce((sum, run) => sum + detectedReturns(run).length, 0)));
console.log('confirmed, of eligible  ', interval(confirmed.length, eligible.length));
console.log('solved, all eligible    ', interval(eligible.filter((run) => run.resolved).length, eligible.length));
console.log('solved, confirmed       ', interval(confirmed.filter((run) => run.resolved).length, confirmed.length));
console.log('false alarms by cause   ', JSON.stringify(Object.fromEntries(Object.entries(Object.groupBy(detected.filter((run) => !verdict(run).confirmed.length), (run) => verdict(run).cause!)).map(([cause, members]) => [cause, members!.length]))));
const expected = Object.entries(LEFT).map(([framework, left]) => {
  const here = confirmed.filter((run) => run.framework === framework).length;
  return [framework, here, Math.round((left * here) / runs.filter((run) => run.framework === framework).length)] as const;
});
console.log('expected in main data   ', expected.reduce((sum, [, , count]) => sum + count, 0), JSON.stringify(expected));
const saved = confirmed.reduce((sum, run) => sum + run.messages - Math.min(...verdict(run).confirmed), 0);
console.log('messages after the first confirmed return, of all messages in eligible runs:', `${((100 * saved) / eligible.reduce((sum, run) => sum + run.messages, 0)).toFixed(2)}%`);

// Runs from the same repository are not independent, so whole repositories are resampled.
const byRepo = Object.values(Object.groupBy(runs, (run) => run.repo)) as Result[][];
const isConfirmed = new Set(confirmed.map((run) => run.run));
const random = seededRandom(20270104);
function bootstrap(measure: (sample: Result[]) => number): string {
  const values = Array.from({ length: 5000 }, () => measure(Array.from({ length: byRepo.length }, () => byRepo[Math.floor(random() * byRepo.length)]!).flat())).sort((a, b) => a - b);
  return `${(100 * measure(runs)).toFixed(2)}% (${(100 * values[125]!).toFixed(2)} to ${(100 * values[4874]!).toFixed(2)}%)`;
}
const rate = (sample: Result[]) => sample.filter((run) => isConfirmed.has(run.run)).length / sample.filter((run) => run.eligible).length;
// Every framework counts as much as its share of eligible runs in the dataset.
const weighted = (sample: Result[]) => {
  let hits = 0;
  let total = 0;
  for (const [framework, left] of Object.entries(LEFT)) {
    const members = sample.filter((run) => run.framework === framework);
    const scale = (left + 240) / members.length;
    hits += scale * members.filter((run) => isConfirmed.has(run.run)).length;
    total += scale * members.filter((run) => run.eligible).length;
  }
  return hits / total;
};
const messagesAfter = (sample: Result[]) => {
  const pool = sample.filter((run) => run.eligible);
  return pool.reduce((sum, run) => sum + (isConfirmed.has(run.run) ? run.messages - Math.min(...verdict(run).confirmed) : 0), 0) / pool.reduce((sum, run) => sum + run.messages, 0);
};
console.log(`\nBootstrap over ${byRepo.length} repositories:`);
console.log('confirmed, of eligible  ', bootstrap(rate));
console.log('  weighted by framework ', bootstrap(weighted));
console.log('messages after return   ', bootstrap(messagesAfter));
console.table(Object.keys(LEFT).map((framework) => {
  const members = runs.filter((run) => run.framework === framework);
  const count = (test: (run: Result) => boolean) => members.filter(test).length;
  return { framework, sampled: members.length, rebuilt: count((run) => run.rebuilt), eligible: count((run) => run.eligible), detected: detected.filter((run) => run.framework === framework).length, confirmed: count((run) => isConfirmed.has(run.run)), models: new Set(members.map((run) => run.model)).size };
}));
console.log('confirmed runs:', confirmed.map((run) => `${run.run.slice(0, 8)} ${run.framework}/${run.model} ${run.repo} solved=${run.resolved}, return at ${Math.min(...verdict(run).confirmed)} of ${run.messages}`).join('\n  '));
const missed = load<{ run: string; verdict: string; cause?: string }[]>('missed-check');
const unrejected = runs.filter((run) => run.rebuilt && !detected.includes(run) && run.returns.some(({ kind, stash }) => kind === 'strict' && !stash));
if (unrejected.length !== missed.length || unrejected.some((run) => !missed.some((entry) => run.run.startsWith(entry.run)))) throw new Error('The missed check does not cover the right runs');
console.log('returns without a recognized rejection:', missed.length, 'runs,', JSON.stringify(Object.fromEntries(Object.entries(Object.groupBy(missed, (entry) => entry.cause ?? entry.verdict)).map(([cause, members]) => [cause, members!.length]))));
console.log('test results not readable', interval(runs.reduce((sum, run) => sum + run.unclear, 0), runs.reduce((sum, run) => sum + run.tests, 0)));
const both = new Set([...confirmed.map((run) => run.run.slice(0, 8)), ...missed.filter((entry) => entry.verdict === 'wider definition').map((entry) => entry.run)]);
console.log('with the wider case, of rebuilt runs', interval(both.size, runs.filter((run) => run.rebuilt).length));
console.log('full undo of rejected code:', runs.filter((run) => run.eligible && run.returns.some(({ kind, stash, rejectedBy }) => kind === 'full undo' && !stash && rejectedBy)).length, '| loose:', runs.filter((run) => run.eligible && (run as unknown as { loose: unknown[] }).loose.length).length);

// Looked at after the results were known, so this split is exploratory.
console.log('\nconfirmed, of eligible, by model:');
for (const [model, members] of Object.entries(Object.groupBy(eligible, (run) => run.model))) console.log(' ', model.padEnd(24), interval(members!.filter((run) => isConfirmed.has(run.run)).length, members!.length));
for (const repo of new Set(confirmed.map((run) => run.repo))) console.log(' ', repo.padEnd(36), eligible.filter((run) => run.repo === repo).length, 'eligible,', confirmed.filter((run) => run.repo === repo).length, 'confirmed');
console.log('if the detector missed as many as it found', interval(2 * confirmed.length, eligible.length));
console.log('messages after a confirmed return', confirmed.reduce((sum, run) => sum + run.messages - Math.min(...verdict(run).confirmed), 0), 'of', eligible.reduce((sum, run) => sum + run.messages, 0));
console.log('repositories with an eligible run', new Set(eligible.map((run) => run.repo)).size);
const anyReturn = (run: Result & { loose?: unknown[] }) => run.returns.some(({ stash, rejectedBy }) => !stash && rejectedBy) || Boolean(run.loose?.length);
console.log('any return to rejected content, without the hand check', interval(eligible.filter(anyReturn).length, eligible.length));
