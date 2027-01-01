# 02 – Novelty check

**State:** search plan only. No query has been run, and no related work is cited yet.

## Search plan

Queries are search terms, not citations. Names of existing benchmarks or products appear only to find related work.

| # | Query | Where | Date run | Relevant results |
|---|---|---|---|---|
| 1 | plausible but incorrect patches test overfitting program repair | arXiv, Semantic Scholar | | |
| 2 | insufficient tests coding agent benchmark false positives | arXiv, Semantic Scholar | | |
| 3 | SWE-bench test adequacy incorrect patches pass | arXiv, Semantic Scholar, GitHub | | |
| 4 | JavaScript TypeScript bug benchmark real bugs | arXiv, GitHub | | |
| 5 | mocks snapshots test quality LLM generated fixes | arXiv, Semantic Scholar | | |
| 6 | reward hacking tests coding agents | arXiv, GitHub | | |

Then, for the closest papers, check their references and the works that cite them. Access rules and rate limits are in [scouting/sources.md](../../scouting/sources.md).

## Questions the search must answer

- How do existing benchmarks handle fixes that pass weak tests, and do any cover Node/TypeScript?
- Is there already a taxonomy of why such fixes pass?
- Has anyone linked false passes to the **type** of test?

## Decision rules, set in advance

- **Proceed:** the delta is specific, measurable and not covered by the closest works.
- **Narrow:** If false passes are well measured in other languages, focus on the link between test category and vulnerability, or on features typical of Node/TypeScript such as mocks, snapshots and type-only checks.
- **Abandon:** An open Node/TypeScript dataset with an independent oracle and a taxonomy by test category already exists.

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
