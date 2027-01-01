# 04 – Silent failure PR audit

A verifier that compares what an agent claims in a pull request ("I completed X") with executable evidence (tests, diff, build) and flags the discrepancies.

**State:** planned. There is no code yet, and the novelty gate has not been run.

## Research question

How often do agent PRs declared complete contain discrepancies between claim and evidence?

## Install

Nothing to install yet. Planned stack: TypeScript on Node.js. Exact commands and versions will be added with the first working version and tested from a clean clone.

## Run

Nothing to run yet. The first version will provide commands to:

- verify one example PR
- run the evaluation on the labeled sample
- regenerate tables and figures

## Limitations

- Only PRs explicitly marked as agent-generated are included, so the sample is not representative of all agent work.
- PRs that cannot be built are excluded from execution results, and their number is reported.
- Claims about behavior cannot always be checked automatically and need human labels.

## Documents

- [Novelty check](docs/novelty-check.md)
- [Research questions](docs/research-questions.md)
- [Evaluation plan](docs/evaluation-plan.md)
- [Paper skeleton](PAPER.md)
- [Operational plan](../TASKS.md)

## License

All rights reserved, see [LICENSE](../LICENSE). Third-party data and code keep their own licenses.
