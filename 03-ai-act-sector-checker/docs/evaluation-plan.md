# 03 – Evaluation plan

**State:** draft. To be frozen, in its own commit, before the main experiment.

## Design

1. **First:** verify the current application timeline on official EU sources, including any amendment. Repeat before writing the paper.
2. Build a versioned corpus with the official German and English texts.
3. Write the annotation guide and annotate system descriptions **before** looking at any model output.
4. Compare all methods on the same descriptions, in both languages.
5. Keep part of the descriptions aside until the final evaluation.

## Metrics

| Metric | How it is calculated |
|---|---|
| Precision, recall, F1 | Obligations found compared with the annotated checklist |
| Reference accuracy | References that exist and support the obligation / all references |
| Non-existent references | References to passages that do not exist / all references |
| Annotator agreement | Agreement between two annotators on a shared sample |

## Baselines

- LLM without retrieval
- Full legal text in the context, without retrieval
- Rule-based decision tree

## Data

20 to 30 system descriptions *(proposed)*, with no real company data. Legal texts come from official sources only, recorded with version and check date. Reuse terms must be verified before redistribution.

## Statistics

Confidence intervals resampled by system description. Paired comparison between languages and methods. The sample is small, so effect sizes are reported next to any test.

## Success criterion

The timeline is verified and dated, the annotated set has reported agreement, and all methods are compared in both languages.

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
