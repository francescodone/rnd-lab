# 01 – Evaluation plan

**State:** draft. To be frozen, in its own commit, after the pilot and before the main analysis.

## Approach

The study uses recorded agent runs. A stop rule only cuts a run short and does not change what happened before, so its effect can be calculated from the recording. **No model calls are needed.**

This also sets the limit of the claim: a rule that only stops can save tokens, but never solve more tasks.

## Data

[Open-SWE-Traces](https://huggingface.co/datasets/nvidia/Open-SWE-Traces) (NVIDIA, CC BY 4.0): about 87,000 TypeScript runs across four releases, with a solved/unsolved label.

- **Main analysis:** frameworks with an explicit edit tool. mini-SWE-agent is expected to be excluded, because it works through the shell; the pilot confirms this.
- **Excluded:** runs with an unknown outcome, and runs whose code state cannot be rebuilt. Both numbers are reported.
- **Known bias:** the dataset paper says runs that hit the step limit or had repeated tool errors were removed. Rates are therefore treated as a lower bound.
- **Publication:** only run IDs, derived labels and aggregates, with attribution. Raw runs are not republished, because they can contain names or email addresses.

## Phase 1: pilot

A random sample of 200 TypeScript runs, spread across frameworks. These runs are not used in the main analysis.

| Check | Continue if *(proposed)* |
|---|---|
| Code state can be rebuilt | in at least 70% of runs |
| Detected strict returns confirmed by hand | at least 80% |
| Expected strict returns in the main analysis | at least 300 |

With about 300 returns, a success rate can be estimated to within roughly ±6 points, enough to detect a 10-point gap.

If the pilot yields few returns to check by hand, more runs are sampled only for that check. If a condition is not met, stop and decide together: change the definition, change the data, or abandon.

## Phase 2: main analysis

1. Split the data by repository into a development part and a held-out part.
2. Finish the detector and the matching rules on the development part.
3. Freeze this plan.
4. Calculate the final results once, on the held-out part.

## Stop rules compared

| Rule | Role |
|---|---|
| Stop at the first strict return | Main rule |
| Stop at the second strict return | More cautious variant |
| **Matched random stopping** | Key control: same number of runs, same framework and model, stopped at the same step |
| Step limit with equal token savings | Simple alternative |
| Alternating-action detector, as in OpenHands | Existing practice |
| Never stop | Reference |

**Matching by task:** harder tasks may cause both more returns and more failures. Where several runs of the same task exist, the comparison is repeated within the task. If the gap disappears there, the signal reflects task difficulty and not a failing attempt.

## Metrics

| Metric | How it is calculated |
|---|---|
| **Return rate** (main, H1) | Eligible runs with at least one strict return / eligible runs |
| **Success gap** (main, H2) | Success rate of matched random runs − success rate of runs with a return |
| **Lost successes at equal savings** (H3) | Solved runs that the rule would have stopped, compared with the step limit |
| Tokens saved | Tokens after the stopping point, as a share of all tokens |
| Detector precision | Detected returns confirmed by hand / detected returns checked |
| Rebuildable share | Runs whose code state can be rebuilt / sampled runs |

Tokens are estimated from the recorded messages with one fixed tokenizer if the data has no usage figures. Savings are reported with and without prompt caching, because caching changes the cost of long runs.

## Statistics

- 95% confidence intervals by bootstrap, resampling repositories, because runs from the same repository are not independent.
- Random stopping is repeated with many recorded seeds.
- Results are shown per framework and model as well as overall.
- H1 to H3 use the strict definition. Everything else is labeled exploratory.

## Success criterion

H1–H3 each have an answer with a confidence interval, whether positive or negative, and one command regenerates all results from the public data.

## To fix before the main analysis

| Item | Value |
|---|---|
| Dataset releases and exact revision | [TODO] |
| Frameworks included | [TODO, after the pilot] |
| Normalization rules for code | [TODO] |
| Recognized test commands and failure patterns | [TODO] |
| Shell commands recognized as edits | [TODO] |
| Seeds | [TODO] |
| Thresholds for H1–H3 | [TODO, confirm or change the proposed values] |
| Date and commit of the freeze | [TODO] |

## Possible phase 3: live test

Only if H2 and H3 are supported, and only after approval: apply the rule to a running agent. This needs a model and a token budget.

## Deviations from the plan

None so far.
