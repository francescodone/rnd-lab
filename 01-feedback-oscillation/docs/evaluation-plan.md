# 01 – Evaluation plan

**State:** draft. To be frozen, in its own commit, before the main experiment.

## Design

1. Run every task with a generous attempt cap, several times per model, and save every attempt.
2. Apply the stop policies **to the saved logs**. A policy that only stops does not change what happened before it stops, so all policies can be compared on identical runs without extra token cost.
3. Policies that change the agent's behavior, such as a restart, need new runs.
4. Run a small pilot to estimate the oscillation rate and set the sample size.

## Metrics

| Metric | How it is calculated |
|---|---|
| Oscillation rate | Runs with at least one oscillation / runs not solved at the first attempt |
| Cost per solved task | Total cost of all runs / number of solved tasks |
| Success rate | Solved runs / all runs |
| Lost successes | Runs stopped by the policy that would have been solved later |
| Detector precision | Share of detected oscillations confirmed by hand on a sample |

## Baselines

- Single attempt without feedback
- Fixed attempt cap
- Smaller fixed cap with the same average cost as the policy
- Stop when the number of failing tests does not fall
- Random stopping at the same rate as the policy

## Data

To be chosen in the deep dive. Requirements: automated tests, TypeScript, a license that allows use, and a mix of difficulties so that some first attempts fail. Record whether a task may have been in the training data.

## Statistics

Bootstrap confidence intervals resampled by task, because runs of the same task are not independent. Paired comparison between policies on the same runs.

## Success criterion

H1–H3 each have an answer with a confidence interval, whether positive or negative, and one command regenerates all results from the logs.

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
