# 01 – Evaluation plan

**State:** closed on 2027-01-01. The [pilot](pilot.md) did not meet one of its three conditions, and the project ends with a [paper](../PAPER.md) on the negative result. The plan was never frozen, and phases 2 and 3 were not carried out. They stay here as a record.

## Approach

The study uses recorded agent runs. A stop rule only cuts a run short and does not change what happened before, so its effect can be calculated from the recording. **No model calls are needed.**

This also sets the limit of the claim: a rule that only stops can save tokens, but never solve more tasks.

## Data

[Open-SWE-Traces](https://huggingface.co/datasets/nvidia/Open-SWE-Traces) (NVIDIA, CC BY 4.0): 118,327 TypeScript runs across four releases, counted in the data itself, with a solved/unsolved label.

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

All changes below were made during or after the pilot. No main analysis was run.

| Date | Change | Reason | Seen before the change |
|---|---|---|---|
| 2027-01-01 | Number of TypeScript runs corrected from about 87,000 to 118,327 | The dataset card undercounts one release and labels another one differently | Index only |
| 2027-01-01 | Compiler errors also count as a rejection | One real return was missed because the code did not compile, so no test failed | First 200 runs |
| 2027-01-01 | `git stash` round trips no longer count as a return | Both detected returns were checks of whether failures already existed, not decisions to go back | First 200 runs |
| 2027-01-01 | 800 more runs sampled, only for the hand check | Two detected returns are too few to judge the detector | First 200 runs |
| 2027-01-01 | mini-SWE-agent excluded from the second sample | Its code state could be rebuilt in 11 of 40 runs | First 200 runs |
| 2027-01-01 | Main analysis dropped; the pilot data is reported as an exploratory result | One condition was not met, and the possible saving is small | All pilot results |
| 2027-01-01 | 22 further runs read by hand for missed returns | Only detected returns had been read | All pilot results |
| 2027-01-01 | Results also split by model | Five of the six confirmed runs come from one model | All pilot results |
| 2027-01-01 | Blind second check prepared for all 43 cases instead of half of them | The number of cases is small | All pilot results |

### Rules for the hand check

Written after reading the first 200 runs and before looking at any return in the 800 new ones. A return is **confirmed** only if all three hold:

1. The agent's own edits bring the code back to the same content.
2. Before that, the tests or the compiler reported an error on this code, and the error concerns the change. Failures that already existed do not count.
3. Going back is a decision. Reverting for a moment to check something, or passing through old content in the middle of a larger edit, does not count.
