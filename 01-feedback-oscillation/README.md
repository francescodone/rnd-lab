# 01 – Feedback oscillation

Coding agents sometimes bring their code back to a version that the tests already rejected. This project measures how often that happens in TypeScript repositories, and whether it is a good moment to stop the run.

It analyzes public recordings of agent runs, so it needs no model calls.

**State:** pilot done, next step to be decided.

**Pilot result:** this happens rarely. 6 of 565 eligible runs went back to rejected code (1.1%, 95% interval 0.5 to 2.3%). Stopping them at that moment would have skipped only 0.72% of all messages. Of 21 runs the detector reported, 15 were false alarms, mostly git cleanup. Details and limits are in the [pilot report](docs/pilot.md).

## Research question

When an agent returns to an already rejected code state, is stopping there better than stopping the same share of runs at random?

## Install

Requires Node.js 24 or later. It runs the TypeScript files directly, so there is no build step.

```bash
npm ci
```

```bash
npm test
```

## Run

List all TypeScript runs in the dataset. This downloads only the needed columns:

```bash
npm run index
```

Download the pilot sample of 200 runs, then analyze it:

```bash
npm run sample
```

```bash
npm run analyze
```

The second sample of 800 runs, used only for the hand check:

```bash
npm run sample -- check-sample
```

```bash
npm run analyze -- check-sample
```

Print the numbers in the pilot report:

```bash
npm run summary
```

Read one run step by step, for example the one that goes back and forth seven times:

```bash
node src/show.ts 295d14cc 148 270
```

Downloads go to `data/`, which is not committed. The sampled run IDs and derived results are in [`pilot/`](pilot/). Nothing from the recorded runs is ever executed; shell commands are only read.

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
- [Pilot report](docs/pilot.md)
- [Paper skeleton](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
