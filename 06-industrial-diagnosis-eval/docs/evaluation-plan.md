# 06 – Evaluation plan

**State:** draft. To be frozen, in its own commit, before the main experiment.

## Design

1. Write the rubric with at least one expert and test it in a pilot.
2. Generate diagnoses with several configurations, to obtain a range of quality.
3. Experts rate them without knowing which system produced them.
4. Compare detection metrics, expert ratings and LLM judge.

## Metrics

| Metric | How it is calculated |
|---|---|
| Detection precision, recall, F1 | Against the dataset labels |
| Expert score | Average rubric score per diagnosis |
| Rater agreement | Between experts, and between experts and LLM judge |
| Correlation | Between detection metrics and expert scores |

## Baselines

- Classical anomaly detector with template explanations
- LLM without tools
- Dataset fault label used as the diagnosis

## Data

One public dataset with documented faults and a suitable license, chosen in the deep dive. Expert ratings are pseudonymized, and experts consent in writing to their use.

## Statistics

Sample size estimated from the pilot. Confidence intervals resampled by recording. If correlation can be computed only per configuration, report it as exploratory.

## Success criterion

A pre-declared number of diagnoses is rated by at least two experts, and H1–H2 are answered.

The project succeeds if the questions are answered reliably, not only if the hypotheses are confirmed.

## To fix before the main experiment

| Item | Value |
|---|---|
| Models and exact versions | [TODO] |
| Sample size and runs per configuration | [TODO] |
| Seeds | [TODO] |
| Maximum budget | [TODO] |
| Exclusion rules | [TODO] |
| Date and commit of the freeze | [TODO] |

## Deviations from the plan

None so far.
