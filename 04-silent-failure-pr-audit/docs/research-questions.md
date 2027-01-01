# 04 – Research questions and hypotheses

Values marked *(proposed)* are confirmed in the deep dive and frozen before data collection.

## Questions

- **RQ1:** How often do agent PRs declared complete contain discrepancies between claim and evidence?
- **RQ2:** How much does a separate verifier reduce the number of undetected discrepancies?
- **RQ3:** Which kinds of claim are least reliable?

## Definitions

- **Claim:** a checkable statement in the PR title or description.
- **Mechanical claim:** can be checked directly, for example "all tests pass", "adds tests" or "the build works".
- **Behavior claim:** concerns what the code does, for example "fixes the crash on empty input".
- **Discrepancy:** evidence contradicts the claim. Missing evidence is "not verifiable" and is counted separately.
- **Declared complete:** the PR states that the work is finished and is not a draft.

## Hypotheses

| ID | Hypothesis | Not supported if |
|---|---|---|
| H1 | At least 15% *(proposed)* of PRs declared complete contain at least one discrepancy. | The interval for the rate lies below 15%. |
| H2 | The verifier finds at least 60% of discrepancies with at least 80% precision *(both proposed)*. | Either value is not reached on the held-out set. |
| H3 | Discrepancies are more common in claims about behavior than in mechanical claims. | No difference, or the opposite direction. |

If the interval is too wide to decide, the result is reported as inconclusive. Hypotheses that turn out to be false are reported in the paper.

## To clarify in the deep dive

- LLM and token budget for claim extraction and verification
- Agents, languages and time window
- How many PRs can be labeled by hand, and by whom
- Only merged PRs, or also closed and open ones
