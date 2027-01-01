# 01 – Novelty check

**State:** search plan only. No query has been run, and no related work is cited yet.

## Search plan

Queries are search terms, not citations. Names of existing benchmarks or products appear only to find related work.

| # | Query | Where | Date run | Relevant results |
|---|---|---|---|---|
| 1 | LLM coding agent oscillation between fixes | arXiv, Semantic Scholar | | |
| 2 | iterative program repair test feedback loop non-convergence | arXiv, Semantic Scholar | | |
| 3 | self-repair code generation diminishing returns iterations | arXiv, Semantic Scholar | | |
| 4 | early stopping policy LLM agent token cost | arXiv, Semantic Scholar | | |
| 5 | agent loop detection stuck repetition | arXiv, GitHub | | |
| 6 | coding agent trajectory analysis failure modes | arXiv, Semantic Scholar, GitHub | | |

Then, for the closest papers, check their references and the works that cite them. Access rules and rate limits are in [scouting/sources.md](../../scouting/sources.md).

## Questions the search must answer

- Has anyone measured returning to an earlier wrong fix, rather than general failure to improve?
- Do popular agents already include loop detection, and has its effect been measured?
- Is there a comparison with a smaller attempt cap at equal cost?

## Decision rules, set in advance

- **Proceed:** the delta is specific, measurable and not covered by the closest works.
- **Narrow:** If oscillation has been measured but the stop policy has not, focus on the policy and the equal-cost comparison. If both exist for Python, consider a replication in TypeScript.
- **Abandon:** A published study already measures frequency and the effect of stopping under comparable conditions, and a replication would add nothing measurable.

Narrowing and abandoning both need confirmation before anything else happens.

## Closest works

To be filled in only with sources that were opened and verified.

| # | Work and link | Research question | Main result | What it does not cover | Opened on |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

## Could not be verified

None so far.

## Delta

[TODO: one specific, measurable sentence]

## Decision

[TODO: proceed, narrow or abandon, with reason and date]
