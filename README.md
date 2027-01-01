# rnd-lab

Research and proof-of-concept projects on AI agents. Each project aims at a working tool and a short paper with reproducible numbers, including negative results.

**Current state:** the novelty check and the pilot for 01 are done. The other projects have not started.

## Projects

| # | Project | Question | State |
|---|---|---|---|
| 01 | [Feedback oscillation](01-feedback-oscillation/) | When an agent returns to an already rejected version of the code, is that a good moment to stop? | pilot done: it happens rarely, next step to be decided |
| 02 | [False-pass benchmark](02-false-pass-benchmark/) | How often does a fix pass the tests without resolving the problem? | planned |
| 03 | [AI Act sector checker](03-ai-act-sector-checker/) | How well does an LLM extract AI Act obligations from German legal text? | planned |
| 04 | [Silent failure PR audit](04-silent-failure-pr-audit/) | How often do agent PRs claim more than they deliver? | planned |
| 05 | [Agent cost attribution](05-agent-cost-attribution/) | Which decisions really cause token cost in multi-agent systems? | optional |
| 06 | [Industrial diagnosis eval](06-industrial-diagnosis-eval/) | Do detection metrics reflect the diagnosis quality experts see? | optional, postponed |

Execution order: 01 → 02 → 04 → 03. The reasons are in [TASKS.md](TASKS.md#2-execution-order).

## Where things are

- [TASKS.md](TASKS.md): operational plan, quality checklist and status
- [scouting/](scouting/): weekly search for new project ideas

Each project folder contains:

- `README.md`: overview, install and run instructions, limitations
- `PAPER.md`: paper skeleton
- `docs/novelty-check.md`: search plan and outcome of the novelty gate
- `docs/research-questions.md`: questions, definitions and hypotheses
- `docs/evaluation-plan.md`: metrics, baselines, datasets and success criterion

## How a project moves forward

1. Novelty gate: proceed, narrow the angle, or abandon
2. Deep dive: open questions answered, evaluation plan frozen
3. Build, pilot and main experiment
4. Paper draft and quality checklist
5. Publication, only after explicit approval

## License

All rights reserved. The repository is public for reading only; see [LICENSE](LICENSE).
