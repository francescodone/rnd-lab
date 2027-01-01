# Green but Wrong: A Node/TypeScript Benchmark of False-Pass Fixes by Coding Agents

*Provisional title. Skeleton only: every `[TODO]` is filled in from verified sources or logged results.*

## Abstract

- Problem: [TODO]
- Method: [TODO]
- Main result, with number and interval: [TODO]
- Implication: [TODO]

## 1. Introduction

Points to develop: Why "tests pass" is used as proof of success; why this fails; why Node/TypeScript testing habits matter.

- Motivation: [TODO]
- Research questions:
  1. How often does an agent produce a fix that passes the visible tests but fails an independent oracle?
  2. Which test categories are most vulnerable to false passes?
  3. How much does a weak reproducing test reduce the problem?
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

- Table 1: Dataset statistics
- Table 2: False-pass rate by model and test category
- Table 3: Taxonomy with examples

Planned figures:

- Figure 1: Construction funnel
- Figure 2: False-pass rate by test category

- Negative and unexpected results: [TODO]
- Token cost of the experiments: [TODO]

## 5. Limitations

Known from the start:

- The oracle is also made of tests and can miss errors; a sample is reviewed by hand.
- Only bugs whose repos still build are included, which biases the dataset.
- Models may have seen public fixes during training.

Found during the work: [TODO]

## 6. Conclusion

[TODO]

## Reproducibility

- Repository and commit: [TODO]
- Command that regenerates all results: [TODO]
- Data and logs: [TODO]

## References

[TODO. Every entry needs a link and the date it was opened]
