# Done, It Says: Auditing Completion Claims in Agent-Generated Pull Requests

*Provisional title. Skeleton only: every `[TODO]` is filled in from verified sources or logged results.*

## Abstract

- Problem: [TODO]
- Method: [TODO]
- Main result, with number and interval: [TODO]
- Implication: [TODO]

## 1. Introduction

Points to develop: Why reviewers rely on PR descriptions; how agents can claim unfinished work; why execution provides better evidence than text.

- Motivation: [TODO]
- Research questions:
  1. How often do agent PRs declared complete contain discrepancies between claim and evidence?
  2. How much does a separate verifier reduce the number of undetected discrepancies?
  3. Which kinds of claim are least reliable?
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

- Table 1: Discrepancy rate by claim type and agent
- Table 2: Verifier compared with baselines

Planned figures:

- Figure 1: Sampling funnel
- Figure 2: Precision and recall by claim type

- Negative and unexpected results: [TODO]
- Token cost of the experiments: [TODO]

## 5. Limitations

Known from the start:

- Only PRs explicitly marked as agent-generated are included, so the sample is not representative of all agent work.
- PRs that cannot be built are excluded from execution results, and their number is reported.
- Claims about behavior cannot always be checked automatically and need human labels.

Found during the work: [TODO]

## 6. Conclusion

[TODO]

## Reproducibility

- Repository and commit: [TODO]
- Command that regenerates all results: [TODO]
- Data and logs: [TODO]

## References

[TODO. Every entry needs a link and the date it was opened]
