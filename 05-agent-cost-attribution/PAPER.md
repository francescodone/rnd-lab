# Who Spent the Tokens? Decision-Level Cost Attribution in Multi-Agent Systems

*Provisional title. Skeleton only: every `[TODO]` is filled in from verified sources or logged results.*

## Abstract

- Problem: [TODO]
- Method: [TODO]
- Main result, with number and interval: [TODO]
- Implication: [TODO]

## 1. Introduction

Points to develop: Why cost per call is misleading in multi-agent systems; why the cause of a cost is hard to see in a trace.

- Motivation: [TODO]
- Research questions:
  1. Does attribution by downstream effect identify different cost drivers from summing tokens per call?
  2. Does it predict the real savings when a decision is changed?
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

Planned tables:

- Table 1: Agreement between the two rankings
- Table 2: Predicted and measured savings

Planned figures:

- Figure 1: Cost tree of one run
- Figure 2: Cumulative cost by decision

- Negative and unexpected results: [TODO]
- Token cost of the experiments: [TODO]

## 5. Limitations

Known from the start:

- Replays are not deterministic, so every attribution has uncertainty.
- Results depend on what counts as a decision.
- Only a few workloads are covered.

Found during the work: [TODO]

## 6. Conclusion

[TODO]

## Reproducibility

- Repository and commit: [TODO]
- Command that regenerates all results: [TODO]
- Data and logs: [TODO]

## References

[TODO. Every entry needs a link and the date it was opened]
