# 01 – Feedback oscillation

Coding agents sometimes bring their code back to a version that the tests already rejected. This project measures how often that happens in TypeScript repositories, and whether it is a good moment to stop the run.

It analyzes public recordings of agent runs, so it needs no model calls.

**State:** closed after the pilot with a [paper draft](PAPER.md) on the negative result. A second reader still has to check the verdicts.

**Result:** this happens rarely. 6 of 565 eligible runs went back to rejected code (1.1%, 95% interval 0.2 to 2.3%). Stopping them at that moment would have skipped only 0.72% of all messages. Of 21 runs the detector reported, 15 were false alarms, mostly git cleanup. Details and limits are in the [pilot report](docs/pilot.md).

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

Print the numbers in the paper and the pilot report. This needs no download:

```bash
npm run summary
```

Read one run step by step, for example the one that goes back and forth seven times:

```bash
node src/show.ts 295d14cc 148 270
```

### Second check

A second person can judge the same 43 cases without seeing the first verdicts. This needs the downloaded samples from the steps above:

```bash
npm run second-check
```

It writes `data/second-check.html`. Open it in a browser, answer the cases and click **Download answers**. Then compare the answers with the first verdicts:

```bash
npm run second-check -- compare ~/Downloads/second-check-answers.json
```

To keep the check blind, do not read the paper, the pilot report or `pilot/` first. Do not publish the HTML file, because it contains parts of the recorded runs.

## Data handling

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
- [Paper draft](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
