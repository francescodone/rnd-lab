# 01 – Novelty check

**Result (2027-01-01): narrow, confirmed the same day.** The original idea is largely covered. A narrower version looks open and can start from public data. The other project documents now describe the narrower version.

## Delta

| | |
|---|---|
| **Original** | Define oscillation, measure how often it happens, and test a policy that detects it. |
| **Narrowed** | On public TypeScript agent runs, measure how often the code returns to an earlier, already rejected state, and whether stopping at that moment beats stopping the same share of runs at random. |

The result is two numbers with confidence intervals: the rate of returns, and how much less often runs succeed after a return than matched runs stopped at random.

## Why narrow

1. **Oscillation has been measured.** Several studies report it, each with its own definition.
2. **Detecting it and stepping in has been tested,** with higher resolution rates (work 1 below).
3. **Detection already ships in tools,** including OpenHands.

What I did not find in any source I opened:

- A measurement on TypeScript repositories of code **content** returning to an earlier state. Existing work mostly looks at repeated actions or phases.
- A test of that event as a **stop signal** against random stopping of the same share of runs. Work 3 shows why this control matters.

"Not found" means not found with the searches below. It does not prove that nothing exists.

## Closest works

All opened and read in the relevant sections on 2027-01-01.

| # | Work | Research question | Main result | What it does not cover |
|---|---|---|---|---|
| 1 | [Process-Centric Analysis of Agentic Software Systems](https://arxiv.org/abs/2512.02393) (Graphectory, PACMPL/OOPSLA) | What do agent runs reveal beyond pass or fail? | Analyzes 4,000 SWE-bench Verified runs and labels edit reversions. Online monitoring that detects action cycles and redirects the agent cut oscillation by over 90% and raised resolution of problem cases by 6.9% to 23.5%. | The intervention covers 86 runs selected because they had problems, and redirects instead of stopping. The baseline counts a task as solved only if all its repeated runs solve it. No random-intervention control found. |
| 2 | [The Best Programming Language for Tokenmaxxing](https://arxiv.org/abs/2607.22807) | How does token cost vary by programming language? | Describes agents that alternate between 2–3 broken attempts. For Gemma on OCaml, 31% of 1,196 "still stuck" steps rewrote a byte-identical earlier solution. | Contest problems in Python, Java, Rust and OCaml; no TypeScript and no repositories. No stop policy. |
| 3 | [Continue or Restart?](https://arxiv.org/abs/2610.35971) | Can early signals tell which runs to stop? | On 147,002 public runs, early signals barely separate good and bad attempts at the same task (AUC 0.50 at 20k tokens). Learned restarts beat random ones by at most 1.98 points; simply continuing was better in 216 of 224 configurations. | Tests general predictors at fixed token points, not the specific event of code returning to an earlier state. |

## Other relevant works

| Work | Why it matters |
|---|---|
| [LivePlan](https://arxiv.org/abs/2608.06701) | Follow-up to work 1. Detects oscillation by rule and asks an advisor model for a correction; average resolution gain of 9.9%. |
| [TraceProbe](https://arxiv.org/abs/2607.06184) | 2,500 runs. "Tool oscillation" (read–write–read with a failed or reverted write) appears in 5.0% of solved and 8.8% of failed runs. Calls it a weaker clue. |
| [AgentLens](https://arxiv.org/abs/2605.12925) | 1,815 runs. "Regression loops" are equally common in passing (38.7%) and failing (39.5%) runs, so a loop alone may not signal failure. |
| [Does Fixing Break Security?](https://arxiv.org/abs/2608.13404) | Infrastructure code: security checks flip back and forth in 28.5% of 5,968 scenarios. Says this is unexamined outside that field. |
| [Done, But Still Working](https://arxiv.org/abs/2611.22901) | Already replays stop rules on recorded runs, so that method is not new. Its rules react to passing tests or unchanged patches. |
| [StopLoss](https://arxiv.org/abs/2610.25525), [FailFast](https://arxiv.org/abs/2608.03222) | Trained models that predict failure and stop. Possible strong baselines. |
| [Dissecting model behavior through agent trajectories](https://arxiv.org/abs/2606.17454) | Replays repository state after each edit and measures backtracking. Shows a deliberate revert that helped find a second bug. |
| [agent-failure-census](https://github.com/ams-belal/agent-failure-census) | 6.1% of 2,000 runs resubmit the same edit at least four times after the **editor** rejected it. This is not a rejection by tests. It explicitly does not test a guard. |
| [Termination Lag](https://arxiv.org/abs/2611.14960) | Found in the repeated search. Tests every patch in a run. In 1 to 8% of cases agents undo a patch that was already correct, which is the opposite of our question. |
| [OpenHands stuck detector](https://github.com/OpenHands/software-agent-sdk/blob/main/openhands-sdk/openhands/sdk/conversation/stuck_detector.py) | Detects alternating action patterns. A ready-made baseline. |

## Answers to the planned questions

- **Has returning to an earlier wrong fix been measured?** Yes, in work 2, but on contest problems and without TypeScript.
- **Do agents already include loop detection, and has its effect been measured?** Yes to both. The effect was measured for redirecting the agent (work 1, LivePlan).
- **Is there a comparison with a smaller attempt cap at equal cost?** Not for oscillation. For general failure prediction, work 3 compares with random restarts and with continuing.

## Data that makes the narrow version feasible

[Open-SWE-Traces](https://huggingface.co/datasets/nvidia/Open-SWE-Traces) (NVIDIA, CC BY 4.0) holds 118,327 TypeScript runs across its four releases (counted in the data during the pilot), with a solved/unsolved label and five agent frameworks. In three TypeScript runs I inspected, edits and test commands were recorded. The first study could therefore run **without paying for any model calls**.

## Main risks

- **The data may hide the problem.** The [dataset paper](https://arxiv.org/abs/2606.16038) says runs that hit the iteration limit or had repeated tool errors were removed. Those are the runs most likely to oscillate, so rates would be a lower bound. Whether later releases use the same filter is not known.
- **Edits made through shell commands** are harder to reconstruct than edits made with the edit tool, and agents use the shell often. A pilot must measure how many runs can be reconstructed.
- **The signal may not help.** AgentLens and work 3 both point that way. This would be a useful negative result, as long as the intervals are tight.
- **The field moves fast.** Most of these works are from the last six months. Repeat the search before writing the paper.

## Decision

**Narrow** (2027-01-01). This follows the rule set in advance: oscillation has been measured, so focus on the stop signal and the controlled comparison, in TypeScript.

**Next step:** a pilot on 200 TypeScript runs, with the conditions in the [evaluation plan](evaluation-plan.md). If they are not met, decide whether to change the definition or the data, or to abandon 01 and start with 02.

## Search log

All queries were run on 2027-01-01. Terms were adapted to each source's syntax.

| # | Query | arXiv | Semantic Scholar | GitHub |
|---|---|---|---|---|
| 1 | LLM coding agent oscillation between fixes | done | done, nothing relevant | done: small tools only |
| 2 | iterative program repair test feedback loop non-convergence | done | **failed:** throttled on every try | not planned |
| 3 | self-repair code generation diminishing returns iterations | done | done | not planned |
| 4 | early stopping policy LLM agent token cost | done: StopLoss, work 3, "Done, But Still Working" | done: work 2 | done, nothing relevant |
| 5 | agent loop detection stuck repetition | done | done, nothing relevant | done: many small loop detectors |
| 6 | coding agent trajectory analysis failure modes | done: FailFast and others | **failed:** throttled on every try | done, nothing relevant |

Also used: eight further arXiv queries, five web searches, and the list of papers citing work 1, where LivePlan and TraceProbe were found.

### Repeated before writing the paper

Nine further arXiv queries on 2027-01-01 about returns to earlier code, reverts, loops and stopping. They found one more relevant work, Termination Lag, and nothing that measures returns to rejected code in TypeScript repositories or tests them as a stop signal. Three other papers were opened and are only loosely related: [2612.41320](https://arxiv.org/abs/2612.41320), [2610.09088](https://arxiv.org/abs/2610.09088) and [2610.31895](https://arxiv.org/abs/2610.31895).

## Could not be verified

- Semantic Scholar results for queries 2 and 6.
- The tool [Capybala](https://github.com/codesbykhairannoor/capybala) claims to prevent 78.8% of wasted tokens with oscillation detection. The figure is from its README; I did not check its preprint or data.
- AgentLens names "regression loops", but I did not find an exact definition in the text.
