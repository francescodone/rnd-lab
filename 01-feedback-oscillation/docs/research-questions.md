# 01 – Research questions and hypotheses

Narrowed on 2027-01-01 after the [novelty check](novelty-check.md). Values marked *(proposed)* are confirmed after the pilot and frozen before the main analysis.

> **Closed on 2027-01-01:** H1 is not supported, H2 cannot be judged and H3 was not tested. See the [paper](../PAPER.md). The pilot also changed two definitions: compiler errors count as a rejection, and `git stash` round trips do not count as a return. See the [pilot report](pilot.md).

## Questions

- **RQ1:** In TypeScript repositories, how often does a coding agent bring the code back to a state that the tests already rejected?
- **RQ2:** Is a run that does this less likely to succeed than comparable runs at the same point?
- **RQ3:** Is this a better moment to stop than a random moment or a simple step limit?

## Definitions

- **Code state:** the content of all source files the agent has changed, after normalizing formatting. Test files and the agent's own scratch files are excluded.
- **Rejected state:** a code state on which the agent ran tests and at least one failed, before making another edit.
- **Return (strict):** the code becomes identical to an earlier rejected state after at least one different state (A → B → A). This is the main definition.
- **Return (loose):** one file goes back to earlier content while other files differ. Reported separately.
- **Full undo:** the code goes back to the original version, before any edit. Counted separately, because it can be deliberate.
- **Not a return:** repeating the same command, re-running tests, or making an edit that changes nothing.
- **Eligible run:** has a known outcome, a code state that can be rebuilt, at least two different code states and at least one rejected state.

## Hypotheses

| ID | Hypothesis | Not supported if |
|---|---|---|
| H1 | At least 5% *(proposed)* of eligible runs contain a strict return. | The interval for the rate lies below 5%. |
| H2 | After a strict return, runs succeed at least 10 percentage points *(proposed)* less often than matched runs at the same point. | The interval for the difference excludes a gap of 10 points or more. |
| H3 | Stopping at the first strict return loses fewer successes than a step limit that saves the same number of tokens. | The step limit loses as many or fewer. |

If the interval is too wide to decide, the result is inconclusive. If H2 is false, the paper says so: a return looks like failure but does not predict it. Earlier work makes this outcome plausible.

## Outside the scope of version 1

- Running agents live, or redirecting them instead of stopping. Redirecting has already been studied.
- Training a model to predict failure.
- Comparing TypeScript with Python. Possible later with the same data.

## To clarify before the main analysis

- Which dataset releases to use, and whether each one removed runs that hit the step limit
- Whether a full undo should count as a stop signal
- Who labels the second half of the hand-checked sample
