# 03 – AI Act sector checker

A tool that reads a structured description of an AI system (purpose, data, model, users) and produces a checklist of possible obligations with article references. It focuses on German legal text and the intersection with one sector, with insurance as the candidate.

**State:** planned. There is no code yet, and the novelty gate has not been run.

## Research question

How well does an LLM with retrieval extract obligations compared with a checklist annotated by hand?

## Install

Nothing to install yet. Planned stack: TypeScript on Node.js; Python only if retrieval needs it. Exact commands and versions will be added with the first working version and tested from a clean clone.

## Run

Nothing to run yet. The first version will provide commands to:

- generate a checklist from an example YAML file
- run the evaluation against the annotated set
- regenerate tables and figures

## Limitations

- **This is not legal advice.** Output is a research result and must be checked by a qualified person.
- The regulation and its timeline change; each output states the version and check date of the legal text used.
- The reference annotations are not made by lawyers, unless stated otherwise.

## Documents

- [Novelty check](docs/novelty-check.md)
- [Research questions](docs/research-questions.md)
- [Evaluation plan](docs/evaluation-plan.md)
- [Paper skeleton](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
