# Going in Circles: Measuring Fix Oscillation in Test-Driven Coding Agents

*Provisional title. Skeleton only: every `[TODO]` is filled in from verified sources or logged results.*

## Abstract

- Problem: [TODO]
- Method: [TODO]
- Main result, with number and interval: [TODO]
- Implication: [TODO]

## 1. Introduction

Points to develop: Why agents receive test feedback; why average improvement hides runs that go in circles; what this costs.

- Motivation: [TODO]
- Research questions:
  1. How often does oscillation occur in runs that are not solved at the first attempt?
  2. Does a policy that detects oscillation and stops reduce cost per solved task without an unacceptable loss of success rate?
  3. Is the policy better than simply allowing fewer attempts?
- Contributions: [TODO, from the delta confirmed by the novelty gate]

## 2. Related work

[TODO. Only works opened and verified in docs/novelty-check.md]

## 3. Methods

- Definitions: [TODO, from docs/research-questions.md]
- Data: [TODO]
- Systems and baselines: [TODO]
- Metrics and statistics: [TODO, from docs/evaluation-plan.md]
- Models, versions, parameters and seeds: [TODO]
- Deviations from the plan: [TODO]

## 4. Results

| Hypothesis | Result | Interval | Supported, not supported or inconclusive |
|---|---|---|---|
| H1 | [TODO] | [TODO] | [TODO] |
| H2 | [TODO] | [TODO] | [TODO] |
| H3 | [TODO] | [TODO] | [TODO] |

Planned tables:

- Table 1: Oscillation frequency by model and task type
- Table 2: Cost per solved task and success rate by policy

Planned figures:

- Figure 1: Example of an oscillating run
- Figure 2: Cost versus success across policies

- Negative and unexpected results: [TODO]
- Token cost of the experiments: [TODO]

## 5. Limitations

Known from the start:

- A policy that only stops can save money but cannot solve additional tasks.
- Results depend on how oscillation is defined, so a strict and a loose definition are both reported.
- Findings cover only the models, agent loop and tasks tested.

Found during the work: [TODO]

## 6. Conclusion

[TODO]

## Reproducibility

- Repository and commit: [TODO]
- Command that regenerates all results: [TODO]
- Data and logs: [TODO]

## References

[TODO. Every entry needs a link and the date it was opened]
