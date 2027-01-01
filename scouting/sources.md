# Sources and queries

Queries are written as plain phrases and translated into each API's syntax at run time. None has been run yet.

## Access and limits

Official documentation opened on 2027-01-01. Check again if requests start to fail.

| Source | Access | Limit | Checked |
|---|---|---|---|
| arXiv | API | One request every three seconds, one connection at a time, for all machines together | [Terms of use](https://info.arxiv.org/help/api/tou.html) |
| Semantic Scholar | Graph API | 1 request per second with an introductory API key. Without a key, a limit shared by all anonymous users, with possible extra throttling | [API page](https://www.semanticscholar.org/product/api) |
| GitHub | REST search API | 30 searches per minute authenticated, 10 without; 10 per minute for code search; at most 1,000 results per search | [Search docs](https://docs.github.com/en/rest/search/search) |
| Hacker News | Algolia search | **Not verified:** the [API page](https://hn.algolia.com/api) needs JavaScript. Read it in a browser before the first run | pending |
| Blogs, job pages | RSS where available, otherwise manual reading | Check robots.txt and terms for each site; a few pages per run | per site |

## Two limits that change the method

- **Semantic Scholar cannot sort by recent citations.** Its [bulk search](https://api.semanticscholar.org/graph/v1/swagger.json) sorts by paper ID, publication date or total citations. Workaround: restrict the publication date to the last 12 months, then sort by total citations.
- **GitHub cannot sort by star growth.** Repository search sorts by stars, forks, help-wanted issues or last update. Workaround: save star counts in every run file and compare them with the previous run. The first run therefore has no growth figures. Do not use stargazer lists, because they contain individual users.

## arXiv

Categories: cs.AI, cs.SE, cs.CL, cs.LG. Sort by submission date.

| ID | Query |
|---|---|
| A1 | LLM agent AND evaluation AND (benchmark OR reliability) |
| A2 | LLM agent AND tool use AND (failure OR error recovery) |
| A3 | coding agent AND feedback loop |
| A4 | LLM agent AND verification AND (execution OR tests) |
| A5 | multi-agent AND LLM AND (cost OR token efficiency) |
| A6 | LLM agent AND (observability OR tracing OR debugging) |
| A7 | LLM AND (regulatory compliance OR legal text) AND (German OR EU) |
| A8 | LLM agent AND (industrial OR manufacturing) AND evaluation |

## Semantic Scholar

Same topics as A1–A8, last 12 months, sorted by total citations. For each promising paper, also look at who cites it.

## GitHub

| ID | Query | Filter |
|---|---|---|
| G1 | agent evaluation | created in the last 90 days, sorted by stars |
| G2 | llm observability | created in the last 90 days, sorted by stars |
| G3 | coding agent | TypeScript, created in the last 90 days |
| G4 | agent verification OR agent guardrails | updated in the last 30 days |
| G5 | mcp testing OR mcp evaluation | created in the last 90 days |
| G6 | topics `ai-agents`, `llm-evaluation`, `llmops` | updated in the last 30 days, compare star snapshots |

Ignore repos without code, and treat sudden star jumps with caution because stars can be bought.

## Hacker News and engineering blogs

Goal: find recurring **problems**, not solutions. A problem counts as a signal when at least two independent sources describe it.

| ID | Query or source |
|---|---|
| H1 | agent in production |
| H2 | agent reliability OR agent failed |
| H3 | LLM cost OR token cost |
| H4 | AI code review OR agent pull request |
| H5 | LLM evals |
| B1 | Engineering and research blogs of AI labs: Anthropic, OpenAI, Google DeepMind, Mistral |
| B2 | Engineering blogs of developer-tool teams: GitHub, Vercel, LangChain, Sourcegraph |

Exact blog and feed addresses are opened and added here during the first run.

## Local signals for Munich

Goal: understand agent and compliance problems. Use only public job postings and company publications.

| ID | Company | Look for |
|---|---|---|
| M1 | Siemens | industrial agents, diagnosis, engineering assistants |
| M2 | BMW | agents in production and software development, quality |
| M3 | Munich Re | AI risk, AI insurance, underwriting |
| M4 | Allianz | claims automation, AI governance |
| M5 | Helsing | evaluation and verification of AI systems |
| M6 | Celonis | process-aware agents, orchestration |

Search terms: "KI-Agenten", "LLM Engineer München", "AI Engineer Munich", "EU AI Act Umsetzung", "KI-Governance", "agentic AI".

**Record:** company, problem described, link, date. **Never record:** names, contact details or profiles of recruiters, employees or authors. Do not log in to job platforms or scrape them.
