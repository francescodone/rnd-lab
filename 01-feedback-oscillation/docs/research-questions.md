# 01 – Research questions and hypotheses

Values marked *(proposed)* are confirmed in the deep dive and frozen before data collection.

## Questions

- **RQ1:** How often does oscillation occur in runs that are not solved at the first attempt?
- **RQ2:** Does a policy that detects oscillation and stops reduce cost per solved task without an unacceptable loss of success rate?
- **RQ3:** Is the policy better than simply allowing fewer attempts?

## Definitions

- **Attempt:** one patch proposed by the agent, followed by one test run.
- **Strict oscillation:** the normalized patch returns to an earlier state after at least one different patch (A → B → A).
- **Loose oscillation:** the set of failing tests returns to an earlier set after having changed, even if the patches differ.
- **Not oscillation:** repeating the same patch without a change in between. This is stagnation and is counted separately.

## Hypotheses

| ID | Hypothesis | Not supported if |
|---|---|---|
| H1 | At least 10% *(proposed)* of runs not solved at the first attempt contain an oscillation. | The interval for the rate lies below 10%. |
| H2 | Compared with the fixed cap, cost per solved task falls by at least 15% *(proposed)* and success falls by at most 2 percentage points *(proposed)*. | Savings are smaller, or the loss of success is larger. |
| H3 | At equal average cost, the stop policy solves more tasks than a smaller fixed cap. | The smaller cap performs equally well or better. |

If the interval is too wide to decide, the result is reported as inconclusive. Hypotheses that turn out to be false are reported in the paper.

## To clarify in the deep dive

- Model or models, and total token budget
- Existing agent or a minimal loop of our own
- Task source and number of tasks
- Stop only, or also restart with a clean context
