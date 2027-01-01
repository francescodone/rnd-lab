# 03 – Research questions and hypotheses

Values marked *(proposed)* are confirmed in the deep dive and frozen before data collection.

## Questions

- **RQ1:** How well does an LLM with retrieval extract obligations compared with a checklist annotated by hand?
- **RQ2:** Does performance differ between the German and English versions of the same legal text?
- **RQ3:** Are obligations that combine the AI Act with sector rules harder to find?

## Definitions

- **Obligation:** one action required of a specific role, with at least one article reference, and its application date.
- **Role:** the position of the user of the system under the regulation, for example provider or deployer. It must be given in the input, since it changes the obligations.
- **Correct reference:** the cited passage exists and supports the obligation.
- **Intersection obligation:** one that requires reading the AI Act together with a sector rule.

## Hypotheses

| ID | Hypothesis | Not supported if |
|---|---|---|
| H1 | Retrieval at least halves *(proposed)* the rate of wrong or non-existent references compared with the same LLM without retrieval. | The reduction is smaller, or absent. |
| H2 | Recall with German text is at least 5 percentage points *(proposed)* lower than with English text on the same articles and systems. | The difference is smaller, or favors German. |
| H3 | Recall is lower for obligations that combine the AI Act with sector rules than for AI Act obligations alone. | No difference, or the opposite direction. |

If the interval is too wide to decide, the result is reported as inconclusive. Hypotheses that turn out to be false are reported in the paper.

## To clarify in the deep dive

- Sector confirmed as insurance, and which use cases
- Sector rules in scope for v1
- Availability of a lawyer or compliance professional for review
- Invented system descriptions, or ones adapted from public documents
