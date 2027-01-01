# 04 – Evaluation plan

**State:** draft. To be frozen, in its own commit, before the main experiment.

## Design

1. Define the sampling rule in advance, then sample PRs with explicit agent markers.
2. Extract claims, and check the extraction by hand on a sample.
3. **Keep ground truth and verifier separate.** Ground truth uses a stronger procedure: manual environment repair, additional tests, and human labels given without seeing the verifier output. The verifier gets only what it would have in normal use.
4. Develop on one part of the sample and report results on a held-out part.
5. Run all third-party code in a sandbox without credentials, with the network off after installation.

## Metrics

| Metric | How it is calculated |
|---|---|
| Discrepancy rate | PRs with at least one discrepancy / PRs declared complete that can be checked |
| Verifier precision and recall | Against the separate ground truth, by claim type |
| Undetected discrepancies | PRs with a discrepancy accepted by the verifier / all accepted PRs |
| Executable share | PRs that can be built and tested / sampled PRs |
| Cost per PR | Tokens and compute time |

## Baselines

- Accept every claim
- CI status only
- LLM judge that reads the PR but executes nothing

## Data

Public GitHub PRs in TypeScript/JavaScript repos. Store repo, PR number, commit SHA, agent type and labels. **Do not store** author names, profiles or comments by individuals. Publish aggregate results, and open no issues or comments on the audited projects.

## Statistics

Confidence intervals resampled by repo. Report agreement between labelers. The sample size comes from a pilot that estimates the discrepancy rate and the executable share.

## Success criterion

The pre-declared sample is analyzed, and the verifier is compared with all baselines on the held-out part using separate ground truth.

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
