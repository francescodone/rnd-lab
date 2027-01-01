# 01 – Feedback oscillation

A harness that runs a coding agent on tasks with automated tests, feeds the results back, and detects when the agent alternates between wrong fixes instead of making progress.

**State:** planned. There is no code yet, and the novelty gate has not been run.

## Research question

How often does oscillation occur in runs that are not solved at the first attempt?

## Install

Nothing to install yet. Planned stack: TypeScript on Node.js. Exact commands and versions will be added with the first working version and tested from a clean clone.

## Run

Nothing to run yet. The first version will provide commands to:

- run the harness on the example tasks
- run a stop policy on saved logs
- regenerate tables and figures

## Limitations

- A policy that only stops can save money but cannot solve additional tasks.
- Results depend on how oscillation is defined, so a strict and a loose definition are both reported.
- Findings cover only the models, agent loop and tasks tested.

## Documents

- [Novelty check](docs/novelty-check.md)
- [Research questions](docs/research-questions.md)
- [Evaluation plan](docs/evaluation-plan.md)
- [Paper skeleton](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
