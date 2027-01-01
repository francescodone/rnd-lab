# 05 – Research questions and hypotheses

Values marked *(proposed)* are confirmed in the deep dive and frozen before data collection.

## Questions

- **RQ1:** Does attribution by downstream effect identify different cost drivers from summing tokens per call?
- **RQ2:** Does it predict the real savings when a decision is changed?

## Definitions

- **Decision:** a point where an agent chooses between alternatives: delegating, calling a tool, or retrying. To be fixed before building.
- **Direct cost:** tokens used by the call that makes the decision.
- **Downstream cost:** tokens in all later calls that would not have happened, or would have been different, without that decision.

## Hypotheses

| ID | Hypothesis | Not supported if |
|---|---|---|
| H1 | The two methods rank decisions differently, with a Spearman correlation below 0.7 *(proposed)*. | The correlation is 0.7 or higher. |
| H2 | 10% of decisions account for at least half of downstream token cost *(proposed)*. | The cost is spread more evenly. |

If the interval is too wide to decide, the result is reported as inconclusive. Hypotheses that turn out to be false are reported in the paper.

## To clarify in the deep dive

- Which decisions count
- Framework and workloads
- Own project, or an extension of 01
