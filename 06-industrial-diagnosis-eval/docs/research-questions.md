# 06 – Research questions and hypotheses

Values marked *(proposed)* are confirmed in the deep dive and frozen before data collection.

## Questions

- **RQ1:** Do detection metrics predict the diagnosis quality that domain experts perceive?
- **RQ2:** Can an LLM judge replace expert ratings?

## Definitions

- **Detection:** deciding that, and when, something is abnormal.
- **Diagnosis:** naming a probable cause, with evidence from the data and a suggested check.
- **Expert rating:** a score based on a written rubric: correct cause, evidence, usefulness, and dangerous errors.

## Hypotheses

| ID | Hypothesis | Not supported if |
|---|---|---|
| H1 | Detection F1 correlates only weakly with expert ratings, with a Spearman correlation below 0.5 *(proposed)*. | The correlation is 0.5 or higher. |
| H2 | An LLM judge agrees with experts less than experts agree with each other. | The agreement is equal or higher. |

If the interval is too wide to decide, the result is reported as inconclusive. Hypotheses that turn out to be false are reported in the paper.

## To clarify in the deep dive

- Experts available, and how much time they have
- Domain, for example rotating machines
- Dataset with fault labels and a usable license
