# 01 – Feedback oscillation

Coding agents sometimes bring their code back to a version that the tests already rejected. This project measures how often that happens in TypeScript repositories, and whether it is a good moment to stop the run.

It analyzes public recordings of agent runs, so it needs no model calls.

**State:** idea narrowed after the [novelty check](docs/novelty-check.md). The next step is a pilot on 200 runs. There is no code yet.

## Research question

When an agent returns to an already rejected code state, is stopping there better than stopping the same share of runs at random?

## Install

Nothing to install yet. Planned stack: TypeScript on Node.js, with Python only if the statistics need it. Exact commands and versions will be added with the first working version and tested from a clean clone.

## Run

Nothing to run yet. The first version will provide commands to:

- detect returns in one example run and show them step by step
- analyze a sample of the public dataset
- compare the stop rules
- regenerate tables and figures

## Limitations

- A rule that only stops can save tokens, but cannot solve additional tasks.
- The dataset paper says runs that hit the step limit were removed, so the real rate of returns may be higher.
- Runs whose code state cannot be rebuilt are excluded, mainly those that edit files through shell commands.
- The result shows whether a return predicts failure, not that it causes it.
- Findings cover only the models and agent frameworks in the dataset.

## Data

[Open-SWE-Traces](https://huggingface.co/datasets/nvidia/Open-SWE-Traces) by NVIDIA, CC BY 4.0. The data is not copied into this repository.

## Documents

- [Novelty check](docs/novelty-check.md)
- [Research questions](docs/research-questions.md)
- [Evaluation plan](docs/evaluation-plan.md)
- [Paper skeleton](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
