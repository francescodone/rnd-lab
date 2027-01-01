# 05 – Novelty check

> Optional. Starts only if the novelty gate shows a clear delta over existing tracing tools.

**State:** search plan only. No query has been run, and no related work is cited yet.

## Search plan

Queries are search terms, not citations. Names of existing benchmarks or products appear only to find related work.

| # | Query | Where | Date run | Relevant results |
|---|---|---|---|---|
| 1 | multi-agent LLM token cost attribution | arXiv, Semantic Scholar | | |
| 2 | LLM agent tracing cost per step | GitHub, arXiv | | |
| 3 | failure attribution multi-agent systems LLM | arXiv, Semantic Scholar | | |
| 4 | counterfactual replay LLM agent trajectories | arXiv, Semantic Scholar | | |
| 5 | token efficiency multi-agent systems analysis | arXiv, Semantic Scholar | | |
| 6 | LLM observability cost breakdown OpenTelemetry | GitHub | | |

Then, for the closest papers, check their references and the works that cite them. Access rules and rate limits are in [scouting/sources.md](../../scouting/sources.md).

## Questions the search must answer

- Do tracing tools already attribute **downstream** cost, or only the cost of each call?
- Can methods that attribute failures also be applied to cost?
- Does any work check attribution with real reruns?

## Decision rules, set in advance

- **Proceed:** the delta is specific, measurable and not covered by the closest works.
- **Narrow:** If downstream attribution exists without validation, focus on testing whether its predictions hold.
- **Abandon:** An existing tool or paper already attributes downstream cost and validates it. Because the field is crowded, abandon in case of doubt.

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
