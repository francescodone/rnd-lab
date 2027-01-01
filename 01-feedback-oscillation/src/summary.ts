/** Combines both pilot samples with the verdicts of the hand check and prints the numbers used in docs/pilot.md. */
import { readFileSync } from 'node:fs';
import { interval } from './interval.ts';
import type { Return } from './returns.ts';

interface Result { run: string; framework: string; resolved: number; messages: number; rebuilt: boolean; eligible: boolean; returns: Return[] }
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
