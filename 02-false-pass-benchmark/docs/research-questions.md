# 02 – Research questions and hypotheses

Values marked *(proposed)* are confirmed in the deep dive and frozen before data collection.

## Questions

- **RQ1:** How often does an agent produce a fix that passes the visible tests but fails an independent oracle?
- **RQ2:** Which test categories are most vulnerable to false passes?
- **RQ3:** How much does a weak reproducing test reduce the problem?

## Definitions

- **Visible tests:** what the agent can see and run.
- **Oracle:** independent tests the agent never sees. They fail on the buggy commit and pass with the upstream fix.
- **False pass:** all visible tests pass and the oracle fails.
- **Correct fix:** both pass.
- **Trivial false pass:** an empty patch already passes the visible tests, because the suite never caught the bug. Reported separately, since it says something about the suite and not about the agent.

## Hypotheses

| ID | Hypothesis | Not supported if |
|---|---|---|
| H1 | When a weak reproducing test is visible, at least 10% *(proposed)* of fixes that pass it fail the oracle. | The interval for the rate lies below 10%. |
| H2 | False passes are more frequent when visible tests rely on mocks or snapshots than when they assert behavior. | No difference, or the opposite direction. |
| H3 | A weak reproducing test lowers the false-pass rate compared with the original suite alone, but not to zero. | No reduction, or no false passes remain. |

If the interval is too wide to decide, the result is reported as inconclusive. Hypotheses that turn out to be false are reported in the paper.

## To clarify in the deep dive

- Mine bugs from scratch or extend an existing dataset
- Repos, licenses and date range
- Second labeler for the taxonomy
- Whether generated weak tests are acceptable
