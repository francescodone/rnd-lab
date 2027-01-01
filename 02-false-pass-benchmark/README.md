# 02 – False-pass benchmark

A dataset of tasks derived from real bugs in open source Node/TypeScript repos, built to show when a fix passes the visible tests but does not resolve the problem.

**State:** planned. There is no code yet, and the novelty gate has not been run.

## Research question

How often does an agent produce a fix that passes the visible tests but fails an independent oracle?

## Install

Nothing to install yet. Planned stack: TypeScript on Node.js. Exact commands and versions will be added with the first working version and tested from a clean clone.

## Run

Nothing to run yet. The first version will provide commands to:

- validate every task in the dataset
- evaluate an agent on the tasks
- regenerate tables and figures

## Limitations

- The oracle is also made of tests and can miss errors; a sample is reviewed by hand.
- Only bugs whose repos still build are included, which biases the dataset.
- Models may have seen public fixes during training.

## Documents

- [Novelty check](docs/novelty-check.md)
- [Research questions](docs/research-questions.md)
- [Evaluation plan](docs/evaluation-plan.md)
- [Paper skeleton](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
