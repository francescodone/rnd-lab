# 01 – Pilot report

**Date:** 2027-01-01. **Outcome:** one of the three conditions for continuing is not met. The [plan](evaluation-plan.md) says to stop here and decide how to go on. Decision: close 01 with a [paper](../PAPER.md) on the negative result.

## Result

Coding agents rarely go back to code that the tests or the compiler already rejected. In 565 eligible runs, 6 did: **1.1%** (95% interval 0.2 to 2.3%, resampling repositories). Stopping each of them at that moment would have skipped **0.72%** of all messages, so the stop signal could save very little even if it were perfect.

## Go/no-go conditions

| Condition | Target | Result | Met |
|---|---|---|---|
| Code state can be rebuilt | at least 70% of runs | 69.5% in the planned sample of five frameworks. 81.5% (782 of 960) in the four frameworks with an edit tool | Yes, without mini-SWE-agent |
| Detected returns confirmed by hand | at least 80% | 6 of 21 runs, or 29% (14 to 50%) | **No** |
| Strict returns in the main analysis | at least 300 | about 700 runs expected, plausible range 260 to 1,540 | Probably |

## Data

- **Planned sample:** 200 random TypeScript runs, 40 for each of five frameworks.
- **Second sample:** 800 more runs, 200 for each framework with an edit tool. It was added because the first sample had too few returns to judge the detector.
- **mini-SWE-agent** is excluded after the first sample. It edits through the shell, and only 11 of its 40 runs could be rebuilt.
- None of these runs may be used in a later main analysis.

## How far the rebuilt code can be trusted

- **At the end of a run:** a run counts as rebuilt only if the result matches the final patch recorded in the dataset.
- **During a run:** in the rebuilt runs of the first sample, the code was compared with what the agent saw when it reopened a file it had edited. It matched in 168 of 169 cases.

## What the detector found

| | Runs |
|---|---|
| Eligible | 565 |
| With a detected return | 21 |
| Confirmed by hand | 6 |
| False alarm: git cleanup, then the same change applied again | 9 |
| False alarm: temporary check, such as `git stash` and back | 3 |
| False alarm: debug code added and removed | 2 |
| False alarm: typo corrected | 1 |

The pattern behind the false alarms: identical code does not mean that the agent went back to an old idea. Most of the time it cleaned up its working folder.

Two examples of confirmed returns:

- `69f42612` adds and removes the same change three times, each time after failing tests. The run was **solved** anyway.
- `ae4e1ac1` tries two variants in turn, both with failing tests. The run was not solved.

All verdicts with reasons are in [hand-check.json](../pilot/hand-check.json).

## What this says about the hypotheses

The pilot was built to test feasibility, not the hypotheses. Still:

- **H1** (at least 5% of eligible runs) is very unlikely to hold: the whole interval lies below 5%. That would still be true if the detector had missed as many real returns as it found.
- **H2** (lower success after a return) cannot be judged. 3 of 6 confirmed runs were solved, against 41% of all eligible runs.
- **H3** (better than a step limit) was not tested. With returns this rare, the possible saving is small in any case.

## Limits

- **One reader:** the hand check was done by one reader, the AI assistant that also wrote the detector. Nobody has repeated it.
- **Missed returns:** the 22 rebuilt runs that went back to earlier code without a recognized rejection were read later. None is a missed return under the definition; the verdicts are in [missed-check.json](../pilot/missed-check.json). In one of them, `295d14cc`, the agent goes back and forth seven times, but its own scratch script rejected the code, not the tests. 17% of test results in the second sample could not be read automatically.
- **Detector changed after the first sample:** compiler errors were added and `git stash` was excluded. The second sample tests the changed version, and every change is listed in the [plan](evaluation-plan.md#deviations-from-the-plan).
- **Known error, not corrected:** `.gitignore` counts as source code. It caused one false alarm.
- **Equal shares per framework:** the samples do not reflect how common each framework is in the dataset. All confirmed returns come from OpenHands and SWE-agent runs, none from the 480 Claude Code and OpenCode runs.
- **Independence:** some runs belong to the same repository. The intervals for the return rate take this into account; the others are slightly too narrow.
- **Concentration:** 5 of the 6 confirmed runs come from one model, `qwen35_122b` (5 of its 61 eligible runs), and 3 come from one repository. The rate may differ strongly between models.
- **Filtered data:** the dataset paper says runs that hit the step limit were removed. Those runs may contain more returns.

## Options

1. **Close 01 with a short paper on this negative result.** Nearly all the data is there. Still needed: a second reader for the verdicts.
2. **Improve the detector and measure the rate on the full dataset.** This gives a narrower interval, but the pilot already shows that the practical value is low.
3. **Widen the definition,** for example to returns rejected by the agent's own scripts. This is a new question and needs its own novelty check.

**Chosen on 2027-01-01: option 1.**

## Reproduce

After the steps in the [README](../README.md#run), this prints the numbers above:

```bash
npm run summary
```

The comparison of rebuilt code with what the agent saw was a one-time check and is not part of the scripts.
