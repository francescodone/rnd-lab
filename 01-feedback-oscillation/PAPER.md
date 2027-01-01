# Coding Agents Rarely Return to Rejected Code: A Negative Result for a Stop Signal in TypeScript Repositories

*Draft, 2027-01-01. Not peer reviewed. All hand verdicts come from one reader, and a second check is prepared but not done (Section 5).*

## Abstract

A coding agent sometimes undoes its latest fix and goes back to a version that the tests already rejected. This looks like a clear sign that the run is stuck, and so like a good moment to stop it and save tokens. We tested whether this happens often enough to matter. From public recordings of agent runs on TypeScript repositories, we rebuilt the code after every edit and searched for returns to rejected code. In 565 eligible runs, 21 had a detected return, but only 6 were real when read by hand: 1.1% of runs (95% interval 0.2 to 2.3%). Stopping these runs at their first return would have skipped 0.72% of all messages, and 3 of the 6 runs went on to solve their task. Most false alarms were git cleanup: the agent reset its folder and applied the same change again. In this data, returns to rejected code are too rare to be a useful general stop signal, and identical code alone is weak evidence that an agent is going in circles. Five of the 6 real cases come from one model, so the rate may differ strongly between models.

## 1. Introduction

Coding agents work in a loop: edit, run the tests, edit again. Long runs cost money, and many fail. A cheap and reliable sign that a run is stuck would be useful.

One candidate is easy to explain. The agent tries fix A and the tests reject it. It tries fix B, and then goes back to exactly A. It has learned nothing new about A, so further work looks wasted.

We planned to answer three questions:

1. How often does an agent bring the code back to an already rejected state in TypeScript repositories?
2. Are such runs less likely to succeed than comparable runs at the same point?
3. Is a return a better moment to stop than a random moment or a simple step limit?

A pilot came first. It answered question 1 clearly enough that we did not start the main study. Questions 2 and 3 remain open, but the low rate limits how much any answer could matter.

**Contributions**

- A measurement of returns to rejected code in TypeScript repositories, based on code content and not on repeated actions.
- An account of why the obvious detector fails: 15 of its 21 reported runs were false alarms.
- Public code and derived data for checking the result: run IDs, derived labels, all verdicts with reasons, and the scripts.

## 2. Related work

We repeated our literature search on 2027-01-01 before writing. We found no study that measures returns to rejected code content in TypeScript repositories, or that tests such a return as a stop signal. This does not prove that none exists.

**Going back and forth.** Liu et al. [1] list edit reversions among the problem patterns in agent runs, and show that detecting problems and redirecting the agent can help. TraceProbe [2] finds "tool oscillation" in 5.0% of solved and 8.8% of failed runs. AgentLens [3] finds "regression loops" about equally often in passing (38.7%) and failing (39.5%) runs. These works define the event differently from us and from each other, so the rates cannot be compared directly.

**Returning to identical code.** The closest measurement is by Wu et al. [4]. For one model solving contest problems in OCaml, 31% of 1,196 steps that stayed stuck rewrote a byte-identical earlier solution. Their unit is a step in a stuck run, and ours is a run. Gupta et al. [5] measure backtracking as distance from a verified fix.

**When to stop.** Srinivasan et al. [6] analyze 147,002 public runs, part of them from the same dataset as ours. Restarts guided by early signals beat random restarts by at most 1.98 percentage points, and simply continuing was better in 216 of 224 configurations. Yang et al. [7] already replay recorded runs to evaluate stopping, so that method is not new. Cim et al. [8] study the opposite mistake: in 1 to 8% of cases, agents undo a patch that was already correct.

## 3. Methods

### Data

We used Open-SWE-Traces [9], a public dataset of recorded agent runs with a label for solved or not solved. It contains 118,327 TypeScript runs. The original code of each repository comes from the commit listed in SWE-rebench-V2 [10]. We made no model calls and executed nothing from the recordings.

We drew two random samples with fixed seeds:

- **Planned sample:** 200 runs, 40 for each of five agent frameworks.
- **Second sample:** 800 runs, 200 for each of four frameworks. We added it because the first sample had too few returns to judge the detector.

We excluded mini-SWE-agent after the first sample. It edits files through the shell, and only 11 of its 40 runs could be rebuilt. The results below cover the other four frameworks, 240 runs each.

### Rebuilding the code

We replayed each recorded edit on the original files. A run counts as rebuilt only if the final result matches the patch recorded in the dataset. As a second test, we compared the rebuilt code with what the agent saw when it reopened a file it had edited. This matched in 168 of 169 cases in the first sample.

### Definitions

- **Code state:** the content of all changed source files, ignoring formatting. Test files and the agent's own scratch files do not count.
- **Rejected state:** a code state on which the tests or the compiler reported an error before the next edit.
- **Return:** the code becomes identical to an earlier rejected state after at least one different state. Going back to the original code and `git stash` round trips are not included.
- **Eligible run:** has a known outcome, could be rebuilt, and has at least two code states, one of them rejected.

### Check by hand

An AI assistant, which also wrote the detector, read every detected return. It confirmed a return only if all three of these held:

1. The agent's own edits brought the code back.
2. The earlier error concerned the change, and not failures that already existed.
3. Going back was a decision, and not a temporary check or a step inside a larger edit.

These rules were written after reading the first sample and before looking at any return in the second one.

It also read the 22 rebuilt runs in which the code returned to an earlier changed state **without** a recognized rejection, to look for returns the detector had missed.

### Statistics

Rates of confirmed returns and skipped messages have 95% bootstrap intervals that resample whole repositories, because runs from the same repository are not independent. Other shares have Wilson intervals, which are slightly too narrow for the same reason.

### Changes during the work

The detector changed after the first sample: compiler errors were added as a rejection, and `git stash` round trips were excluded. The second sample was drawn to check the detector, not to estimate the rate. We combine both samples, so the rate is **exploratory**. All changes are listed in the [evaluation plan](docs/evaluation-plan.md#deviations-from-the-plan).

## 4. Results

### Returns are rare

**Table 1.** From sampled runs to confirmed returns. All columns count runs.

| Framework | Sampled | Rebuilt | Eligible | Detected | Confirmed |
|---|---|---|---|---|---|
| Claude Code | 240 | 181 | 132 | 2 | 0 |
| OpenCode | 240 | 213 | 138 | 2 | 0 |
| OpenHands | 240 | 215 | 164 | 5 | 3 |
| SWE-agent | 240 | 173 | 131 | 12 | 3 |
| **Total** | **960** | **782** | **565** | **21** | **6** |

Six of 565 eligible runs contain a confirmed return: **1.1%** (0.2 to 2.3%). Three checks support the conclusion that this is rare:

- **Framework shares:** weighting the frameworks by their size in the dataset gives 1.4% (0.2 to 3.1%).
- **Missed returns:** none of the 22 further runs was a missed return under our definition. Even if the detector had missed as many real cases as it found, the rate would be 2.1% (1.2 to 3.7%).
- **No hand check at all:** counting every detected return as real gives 3.7% (2.4 to 5.6%). Adding the unchecked returns to the original code and of single files gives 4.4% (3.0 to 6.5%). Both stay below 5%, but their intervals do not, so the verdict on H1 below depends on the hand check.

### What this means for the hypotheses

**Table 2.** The three hypotheses. Their thresholds were proposed before the pilot but never frozen.

| Hypothesis | Result | Status |
|---|---|---|
| H1: at least 5% of eligible runs contain a return | 1.1% (0.2 to 2.3%) | Not supported |
| H2: success is at least 10 points lower after a return | 3 of 6 confirmed runs solved, against 231 of 565 eligible runs (41%) | Cannot be judged: too few cases |
| H3: better than a step limit with the same savings | Not tested | Open |

### Little to save

Stopping every confirmed run at its first return would have skipped 480 of 66,370 messages in eligible runs: **0.72%** (0.10 to 1.54%). It would also have stopped 3 runs that later solved their task. This assumes a perfect detector. The real one would have stopped 15 more runs for the wrong reason.

### Identical code does not mean an old idea

**Table 3.** Why 15 of the 21 detected runs were false alarms.

| Cause | Runs |
|---|---|
| Git cleanup, then the same change applied again | 9 |
| Temporary check, such as `git stash` inside a longer command | 3 |
| Debug code added and removed | 2 |
| Typo corrected | 1 |

Only 29% of the detected runs were confirmed (14 to 50%). The planned minimum was 80%. Most often the agent had not changed its mind: it reset its working folder and then repeated its own change.

### Real returns can be reasonable

**Table 4.** The last part of run `ae4e1ac1`, which was not solved. A, B and C are three versions of the same function, and tests fail on all of them.

| Message | Code | What the agent does |
|---|---|---|
| 152 | C | Tries a simpler approach |
| 192 | A | Removes a final line break |
| 206 | B | Allows more blank lines |
| 210 | **A** | Goes back, because A passed more of the tests |
| 218 | **C** | Adds the line break again |
| 222 | **A** | Goes back, because C was worse |

The agent is not simply lost here. It goes back to the best version it has found. In another confirmed run, `f4434455`, the second fix failed more tests than the first, so the agent returned to the first. Rejected code is not all equally bad, and our definition ignores this.

### The cases are concentrated

Five of the 6 confirmed runs come from one model, labeled `qwen35_122b` in the dataset: 5 of its 61 eligible runs, or 8.2% (3.6 to 17.8%). The other five models together have 1 in 504. Three of the 6 runs come from one repository, `platers/obsidian-linter`.

We noticed this after seeing the results, and the numbers are small. It is a reason for caution, not a finding. Our result describes this mix of models. It does not show that returns are rare for every model.

## 5. Limitations

- **One reader.** The assistant that wrote the detector also made all verdicts, and no person has repeated them. With only 6 confirmed cases, a few changed verdicts would change the rate noticeably. A blind second check of 43 cases is ready (see Reproducibility). Its agreement will be added here.
- **Exploratory rate.** The second sample was added after seeing the first one. There is no confirmation on held-out data.
- **Filtered data.** The dataset paper [9] says runs that reached the maximum number of iterations were excluded. These may contain more returns, so the rate for unfiltered runs could be higher. We do not know whether every release used this filter.
- **Runs we could not rebuild.** 178 of 960 sampled runs (18.5%) are missing. In 148 of them, the agent used shell commands to change files in a way our replay does not cover. These runs may behave differently.
- **Unreadable test results.** 17% of test results could not be read automatically. The reading of the 22 further runs covers this gap only where the code became identical again.
- **Narrow definition.** We count only identical code. An agent that returns to the same idea with slightly different code is not counted. In run `295d14cc`, the agent goes back and forth seven times, but its own script rejected the code, not the tests. Returns to the original code (6 runs) and of a single file (4 runs) were detected but not checked by hand.
- **Known detector error.** `.gitignore` counts as source code. This caused one false alarm.
- **Messages, not tokens.** Later messages usually cost more, because the agent reads a longer history. The share of tokens saved may therefore differ from the share of messages.
- **Limited scope.** The results cover TypeScript, four frameworks and six models.

## 6. Conclusion

Going back to rejected code looks like a good stop signal, but in these recordings it is rare. It marked about 1 in 100 eligible runs and would have saved about 0.7% of messages, and 3 of the 6 marked runs still succeeded.

Two lessons may help others:

- **Measure how often a signal occurs before building a policy on it.** The rate limits the benefit, and here a pilot was enough to see that.
- **Do not treat identical code as proof of a loop.** A detector for going in circles has to separate changed decisions from git cleanup and temporary checks, and should consider whether the agent is returning to its best version so far.

The open question is whether some models return often enough for the signal to matter there. That needs a new sample and a frozen plan.

## Reproducibility

- **Code and derived data:** this folder. Run IDs, labels and verdicts are in [`pilot/`](pilot/). Recorded runs are not republished, because they can contain personal data.
- **Dataset revisions:** Open-SWE-Traces `ff9795fd83e47a856aacbbe8c3775ba5ec3100c8`, SWE-rebench-V2 `d7608f017a29ab256400ad4b73d5248d97204966`.
- **Seeds:** 20270101 (planned sample), 20270102 (second sample), 20270103 (order of the second check), 20270104 (bootstrap).
- **All numbers in Section 4:** `npm run summary`. It needs no download.
- **From the raw data:** follow the steps in the [README](README.md#run).
- **Second check:** `npm run second-check`, described in the [README](README.md#second-check).
- **Not scripted:** the comparison of rebuilt code with reopened files (168 of 169) was a one-time check.

**Use of AI:** an AI assistant (Claude, by Anthropic) wrote the code, read the returns, searched the literature and drafted this text. A person set the direction and approved each phase.

## References

All links were opened on 2027-01-01.

1. Liu et al. *Process-Centric Analysis of Agentic Software Systems.* 2025. [arXiv:2512.02393](https://arxiv.org/abs/2512.02393)
2. Shu et al. *What Resolve Rate Hides: Trajectory Structure Diagnostics for Coding Agents* (TraceProbe). 2026. [arXiv:2607.06184](https://arxiv.org/abs/2607.06184)
3. Sahoo et al. *AgentLens: Revealing The Lucky Pass Problem in SWE-Agent Evaluation.* 2026. [arXiv:2605.12925](https://arxiv.org/abs/2605.12925)
4. Wu, Anderson, Guha. *The Best Programming Language for Tokenmaxxing: An Investigation of Coding Agent Behavior Across Programming Languages.* 2026. [arXiv:2607.22807](https://arxiv.org/abs/2607.22807)
5. Gupta et al. *Dissecting model behavior through agent trajectories.* 2026. [arXiv:2606.17454](https://arxiv.org/abs/2606.17454)
6. Srinivasan et al. *Continue or Restart? The Limits of Early Failure Prediction in Coding Agents.* 2026. [arXiv:2610.35971](https://arxiv.org/abs/2610.35971)
7. Yang et al. *Done, But Still Working: Anytime Evaluation of When Coding Agents Should Stop.* 2026. [arXiv:2611.22901](https://arxiv.org/abs/2611.22901)
8. Cim, Topcu, Kandemir. *Termination Lag: Coding Agents Solve Early but Stop Late.* 2026. [arXiv:2611.14960](https://arxiv.org/abs/2611.14960)
9. Ahmad et al. *Open-SWE-Traces: Advancing Dual-Mode Multilingual Distillation for Software Engineering Agents.* 2026. [arXiv:2606.16038](https://arxiv.org/abs/2606.16038). Dataset by NVIDIA, CC BY 4.0: [Hugging Face](https://huggingface.co/datasets/nvidia/Open-SWE-Traces)
10. Nebius. *SWE-rebench-V2.* Dataset: [Hugging Face](https://huggingface.co/datasets/nebius/SWE-rebench-V2)
