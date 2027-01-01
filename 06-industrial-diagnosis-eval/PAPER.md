# Detected Is Not Diagnosed: Expert Evaluation of LLM Agents on Industrial Sensor Data

*Provisional title. Skeleton only: every `[TODO]` is filled in from verified sources or logged results.*

## Abstract

- Problem: [TODO]
- Method: [TODO]
- Main result, with number and interval: [TODO]
- Implication: [TODO]

## 1. Introduction

Points to develop: Why detecting a fault is not explaining it; why explanation quality matters in a plant; what current metrics miss.

- Motivation: [TODO]
- Research questions:
  1. Do detection metrics predict the diagnosis quality that domain experts perceive?
  2. Can an LLM judge replace expert ratings?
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

- Table 1: Detection metrics and expert ratings by system
- Table 2: Agreement between raters

Planned figures:

- Figure 1: Correlation between F1 and expert score
- Figure 2: Annotated failure cases

- Negative and unexpected results: [TODO]
- Token cost of the experiments: [TODO]

## 5. Limitations

Known from the start:

- Public datasets differ from real industrial plants.
- The number of experts and ratings is small.
- Not suitable for safety-relevant or maintenance decisions.

Found during the work: [TODO]

## 6. Conclusion

[TODO]

## Reproducibility

- Repository and commit: [TODO]
- Command that regenerates all results: [TODO]
- Data and logs: [TODO]

## References

[TODO. Every entry needs a link and the date it was opened]
