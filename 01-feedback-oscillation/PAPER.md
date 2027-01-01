# Back to a Rejected Fix: Code-State Returns as a Stop Signal for TypeScript Coding Agents

*Provisional title. Skeleton only: every `[TODO]` is filled in from verified sources or calculated results.*

## Abstract

- Problem: [TODO]
- Method: [TODO]
- Main result, with number and interval: [TODO]
- Implication: [TODO]

## 1. Introduction

Points to develop: agents work in a loop of edits and tests; sometimes they return to a version the tests already rejected; this looks like a clear sign of failure, but nobody we found has tested it against random stopping.

- Motivation: [TODO]
- Research questions:
  1. How often does a coding agent bring the code back to an already rejected state in TypeScript repositories?
  2. Is such a run less likely to succeed than comparable runs at the same point?
  3. Is this a better moment to stop than a random moment or a simple step limit?
- Contributions, to confirm against the results:
  - A definition of oscillation based on code content, not on repeated actions
  - Its frequency in TypeScript repositories
  - A controlled test of its value as a stop signal
  - An open tool that reproduces the analysis

## 2. Related work

[TODO. Only works opened and verified in docs/novelty-check.md. Repeat the search first.]

- Oscillation and inefficiency in agent runs
- Early stopping and failure prediction
- Loop detection in existing agents

## 3. Methods

- Data and its filtering: [TODO]
- Rebuilding code states: [TODO]
- Definition of a return: [TODO, from docs/research-questions.md]
- Stop rules and matched random control: [TODO, from docs/evaluation-plan.md]
- Metrics and statistics: [TODO]
- Pilot, and what changed after it: [TODO, from docs/pilot.md]
- Deviations from the plan: [TODO]

## 4. Results

| Hypothesis | Result | Interval | Supported, not supported or inconclusive |
|---|---|---|---|
| H1: return rate | [TODO] | [TODO] | [TODO] |
| H2: success gap | [TODO] | [TODO] | [TODO] |
| H3: compared with a step limit | [TODO] | [TODO] | [TODO] |

Planned tables:

- Table 1: Runs sampled, rebuilt, eligible and excluded
- Table 2: Return rate by framework and model
- Table 3: Stop rules compared: runs stopped, tokens saved, successes lost

Planned figures:

- Figure 1: Example of a run that returns to a rejected state
- Figure 2: Success rate after a return and in matched runs, overall and within the same task
- Figure 3: Tokens saved against successes lost for each rule

- Negative and unexpected results: [TODO]
- Detector errors found by hand: [TODO]

## 5. Limitations

Known from the start:

- Stopping alone cannot solve additional tasks.
- The dataset paper says runs that hit the step limit or had repeated tool errors were removed, so rates are a lower bound.
- Runs that cannot be rebuilt are excluded and may behave differently.
- The analysis shows prediction, not cause.
- Token savings are calculated from recordings, not measured live.

Found during the work: [TODO]

## 6. Conclusion

[TODO]

## Reproducibility

- Repository and commit: [TODO]
- Dataset revision: [TODO]
- Command that regenerates all results: [TODO]
- Run IDs and derived labels: [TODO]

## References

[TODO. Every entry needs a link and the date it was opened]
