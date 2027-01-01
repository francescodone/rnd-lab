# 05 – Agent cost attribution

> Optional. Starts only if the novelty gate shows a clear delta over existing tracing tools.

A method and tool for attributing token cost in multi-agent systems to the decisions that caused it, rather than only to the calls that spent it.

**State:** planned. There is no code yet, and the novelty gate has not been run.

## Research question

Does attribution by downstream effect identify different cost drivers from summing tokens per call?

## Install

Nothing to install yet. Planned stack: TypeScript on Node.js. Exact commands and versions will be added with the first working version and tested from a clean clone.

## Run

Nothing to run yet. The first version will provide commands to:

- attribute the cost of an example trace
- replay a run with one decision changed
- regenerate tables and figures

## Limitations

- Replays are not deterministic, so every attribution has uncertainty.
- Results depend on what counts as a decision.
- Only a few workloads are covered.

## Documents

- [Novelty check](docs/novelty-check.md)
- [Research questions](docs/research-questions.md)
- [Evaluation plan](docs/evaluation-plan.md)
- [Paper skeleton](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
