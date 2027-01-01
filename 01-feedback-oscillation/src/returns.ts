/** Finds the moments when a run goes back to code it had before. */
import { normalize, isSource, type Files, type Replay } from './replay.ts';

export interface Return {
  step: number; rejectedAt: number | null; rejectedBy: 'tests' | 'compiler' | null; firstSeen: number; between: number; via: string;
  kind: 'strict' | 'full undo'; stash: boolean;
}
export interface LooseReturn { step: number; path: string }

/** Every return to an earlier state, whether or not that state had been rejected. */
export function findAllReturns({ states, tests }: Replay): Return[] {
  const found: Return[] = [];
  for (let i = 2; i < states.length; i++) {
    const state = states[i]!;
    const first = states.findIndex(({ hash }) => hash === state.hash);
    if (first >= i - 1) continue;
    const earlier = tests.filter((test) => test.hash === state.hash && test.step < state.step);
    const rejection = earlier.find(({ outcome }) => outcome === 'fail') ?? earlier.find(({ outcome }) => outcome === 'error');
    found.push({
      step: state.step, rejectedAt: rejection?.step ?? null, rejectedBy: rejection ? (rejection.outcome === 'fail' ? 'tests' : 'compiler') : null,
      firstSeen: states[first]!.step, between: i - first - 1, via: state.via,
      kind: state.hash === 'base' ? 'full undo' : 'strict',
      stash: state.via === 'git stash pop' || state.via === 'git stash',
    });
  }
  return found;
}

/** Returns to code that the tests or the compiler had already rejected. */
export const findReturns = (result: Replay): Return[] => findAllReturns(result).filter(({ rejectedBy }) => rejectedBy !== null);

/** One file returns to rejected content while the code as a whole does not. */
export function findLooseReturns({ states, tests }: Replay, base: Files): LooseReturn[] {
  const content = (files: Files, path: string) => { const value = files.get(path) ?? null; return value === null ? null : normalize(value); };
  const found: LooseReturn[] = [];
  const paths = new Set(states.flatMap(({ files }) => [...files.keys()]).filter((path) => isSource(path, base)));
  for (const path of paths) {
    const original = content(base, path);
    for (let i = 2; i < states.length; i++) {
      const now = content(states[i]!.files, path);
      if (now === content(states[i - 1]!.files, path) || now === original) continue;
      const seen = states.slice(0, i - 1).some(({ files }) => content(files, path) === now);
      const rejected = tests.some((test) => (test.outcome === 'fail' || test.outcome === 'error') && test.step < states[i]!.step && content(test.files, path) === now);
      const whole = states.slice(0, i - 1).some(({ hash }) => hash === states[i]!.hash);
      if (seen && rejected && !whole) found.push({ step: states[i]!.step, path });
    }
  }
  return found;
}
