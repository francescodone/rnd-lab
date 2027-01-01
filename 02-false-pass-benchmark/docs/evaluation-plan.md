# 02 – Evaluation plan

**State:** draft. To be frozen, in its own commit, before the main experiment.

## Design

1. Find bug fixes where the upstream commit added or changed tests.
2. Accept a task only if the original suite passes on the buggy commit, and the oracle fails before the fix and passes after it.
3. Evaluate agents under two conditions: **V0**, the original suite only, and **V1**, the original suite plus a weak reproducing test that fails before the fix.
4. Label each false pass using the taxonomy, with two labelers on a shared sample.
5. Starting taxonomy, to be revised after a pilot: mocked dependency, snapshot, single example input, missing error path, async or timing, types only.

## Metrics

| Metric | How it is calculated |
|---|---|
| False-pass rate | Fixes that pass visible tests and fail the oracle / fixes that pass visible tests |
| True resolution rate | Fixes that pass both / all attempts |
| Rate by category | False-pass rate for each test category |
| Labeling agreement | Cohen's kappa between two labelers |

## Baselines

- Empty patch
- Upstream fix, which must pass the oracle
- Agent with the original suite only (V0)
- Agent with the oracle visible, as an upper bound

## Data

Target for v1: at least 50 tasks from at least 10 repos *(proposed)*. Each task records repo, commits, license, fix date, test category and environment. Publish how many candidates were rejected at each step and why.

## Statistics

Confidence intervals resampled by repo, because tasks from the same repo are not independent. Several runs per task and model. With about 50 tasks, comparisons between categories may be only exploratory; the pilot decides this.

## Success criterion

Every task passes automatic validation, at least two models are measured under V0 and V1, and the taxonomy is applied with reported agreement.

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
