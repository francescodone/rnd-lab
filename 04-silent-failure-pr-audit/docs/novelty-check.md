# 04 – Novelty check

**State:** search plan only. No query has been run, and no related work is cited yet.

## Search plan

Queries are search terms, not citations. Names of existing benchmarks or products appear only to find related work.

| # | Query | Where | Date run | Relevant results |
|---|---|---|---|---|
| 1 | agent generated pull requests empirical study | arXiv, Semantic Scholar | | |
| 2 | AI coding agent pull request dataset GitHub | arXiv, GitHub | | |
| 3 | LLM agent false completion claims verification | arXiv, Semantic Scholar | | |
| 4 | pull request description code inconsistency detection | arXiv, Semantic Scholar | | |
| 5 | silent failure LLM agents detection | arXiv, GitHub | | |
| 6 | agent self-report honesty task completion execution | arXiv, Semantic Scholar | | |

Then, for the closest papers, check their references and the works that cite them. Access rules and rate limits are in [scouting/sources.md](../../scouting/sources.md).

## Questions the search must answer

- Do datasets of agent PRs already exist that could be reused?
- Has any study compared PR claims with **execution**, rather than only with text or merge status?
- Are there existing verifiers that could serve as a stronger baseline?

## Decision rules, set in advance

- **Proceed:** the delta is specific, measurable and not covered by the closest works.
- **Narrow:** If discrepancies have been measured from text alone, focus on execution-based evidence. If execution has also been done, focus on behavior claims or on the verifier.
- **Abandon:** A published study already measures execution-based discrepancies on real agent PRs and evaluates a verifier.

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
