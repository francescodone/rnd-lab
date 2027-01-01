# 05 – Evaluation plan

**State:** draft. To be frozen, in its own commit, before the main experiment.

## Design

1. Record traces of a few fixed workloads.
2. Rank decisions by direct cost and by downstream cost.
3. Change selected decisions, rerun several times, and compare predicted with measured savings.

## Metrics

| Metric | How it is calculated |
|---|---|
| Rank correlation | Spearman correlation between the two rankings |
| Prediction error | Difference between predicted and measured savings |
| Overhead | Extra tokens and time needed for attribution |

## Baselines

- Token sum per call
- Token sum per agent
- Random attribution

## Data

At least two multi-agent workloads with a clear success check, chosen in the deep dive.

## Statistics

Several replays per decision, reported with variance. Confidence intervals resampled by run.

## Success criterion

Predicted savings are compared with real reruns on at least two workloads.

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
