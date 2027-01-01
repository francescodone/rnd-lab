# TASKS: operational plan

This file is the single source of truth for what happens next. The status table is updated after each completed phase.

- Numeric thresholds marked *(proposed)* are starting points. They are confirmed in the deep dive and frozen before any data is collected.
- No related work is cited here. Nothing has been searched yet; citations appear only after the novelty gate, in each project's `docs/novelty-check.md`.

## 1. Common principles

**Stack**
- TypeScript on Node.js for harnesses, runners and CLIs.
- Python only where data analysis or ML needs it, in an isolated environment with a pinned version. The system Python on this machine is 3.9.6, which is too old to build on.
- License: all rights reserved for now, see [LICENSE](LICENSE). MIT was the original plan; whether a project switches to an open source license is decided before its release. Third-party code, datasets and legal texts keep their own terms, recorded next to the data.

**Reproducibility**
- Fix and record seeds for everything we control: task order, sampling, bootstrap.
- LLM output is not deterministic even with fixed settings. Every configuration is run several times and reported with variance or a confidence interval, never as a single number.
- Log for every run: exact model ID, parameters, prompt version, input/output/cached tokens, cost, price date, wall time and harness commit.
- Keep raw logs. Every table and figure in a paper is regenerated from them by one command.
- Write hypotheses, thresholds and exclusion rules in `docs/evaluation-plan.md` before the main experiment. Later changes are listed as deviations.

**Safety**
- Third-party code and agent-generated code run only in a sandbox: container, no host credentials, network off unless a task needs it.
- Every experiment has a hard spending cap that stops the run.

**Commits**
- Conventional Commits with the project as scope, for example `feat(01): add run logger` or `docs(scouting): add run 2027-01-08`.
- Small commits. Changes to an evaluation plan get their own commit, so the history shows what was fixed before the data existed.

**Publication**
- Nothing is published without explicit approval: no public repos, preprints, posts, or issues and PRs on other projects.

## 2. Execution order

**01 → 02 → 04 → 03**, with 05 and 06 optional.

| Step | Why here |
|---|---|
| 01 | Smallest scope. It builds what the others need: sandboxed test execution, run logs and cost accounting. |
| 02 | Reuses the 01 runner and adds the key method: an independent oracle that tells "tests pass" apart from "problem solved". |
| 04 | Needs both: the sandbox from 01, and the oracle method and false-pass taxonomy from 02. Real PRs are messier than curated tasks, so it comes after them. |
| 03 | Technically independent. It depends on regulatory verification and a hand-annotated gold standard, so those can be prepared while 04 runs. |
| 05 | Only if its novelty gate shows a clear delta, because tracing is a crowded field. |
| 06 | Only after at least two projects are completed, and only with access to domain experts. |

**Trade-off to decide:** 03 has the strongest Munich angle but comes last. If that angle becomes a priority, it could move ahead of 04 without breaking any dependency.

## 3. Projects

### 01 – Feedback oscillation

- **Objective:** measure how often test feedback makes a coding agent alternate between wrong fixes, and whether detecting this and stopping saves money.
- **Main research question:** how often does oscillation occur, and does a policy that detects it and stops reduce cost per solved task without losing success rate?
- **Expected delta:** an operational definition of oscillation, its measured frequency on TypeScript tasks, and the cost/success effect of a stop policy. To be confirmed by the gate.
- **Hypotheses**
  - H1: among runs not solved at the first attempt, at least 10% *(proposed)* contain an oscillation.
  - H2: compared with a fixed attempt cap, the stop policy lowers cost per solved task by at least 15% *(proposed)* and loses at most 2 percentage points of success *(proposed)*.
  - H3: at equal average cost, the stop policy solves more tasks than simply using a smaller attempt cap.
- **Repository deliverables (v1):** harness CLI, sandboxed test runner, oscillation detector, pluggable stop policies, run logs, analysis script, small example task set.
- **Paper deliverables**
  - Provisional title: *Going in Circles: Measuring Fix Oscillation in Test-Driven Coding Agents*
  - Tables: oscillation frequency by model and task type; cost and success by policy.
  - Figures: example oscillating run; cost versus success curve across policies.
- **Metrics:** oscillation rate, cost per solved task, success rate, attempts to solution, detector precision on a hand-checked sample.
- **Baselines:** single attempt without feedback; fixed cap; smaller cap with matched cost; "no progress" stop rule; random stopping at the same rate.
- **Main risks and mitigations**
  - *A stop-only policy can never increase success.* State the claim as bounded loss, and always compare with the smaller cap (H3).
  - *Oscillation is rare.* Run a small pilot first. A low frequency with a tight interval is a publishable negative result.
  - *The definition drives the result.* Report a strict and a loose definition, both fixed in advance.
  - *Tasks are memorized by the model.* Prefer recent or newly written tasks and report the split.
- **Completion criterion:** H1–H3 each answered with confidence intervals, results regenerated by one command, paper draft complete.
- **Deep-dive questions**
  - Which model or models, and what total token budget?
  - Existing agent or a minimal loop of our own? A minimal loop is easier to control; an existing agent is more realistic.
  - Which tasks: existing benchmark, newly written, or mixed?
  - After detection: only stop, or also test "restart with a clean context"?

### 02 – False-pass benchmark

- **Objective:** build a dataset of real Node/TypeScript bugs that exposes fixes which pass the visible tests without resolving the problem.
- **Main research question:** how often does an agent produce such a fix, and which test categories are most vulnerable?
- **Expected delta:** a Node/TypeScript dataset with an independent oracle per task, plus a taxonomy linking false passes to test categories. To be confirmed by the gate.
- **Hypotheses**
  - H1: when the agent sees a weak reproducing test, at least 10% *(proposed)* of the fixes that pass it fail the oracle.
  - H2: false passes are more frequent when visible tests rely on mocks or snapshots than when they assert behavior.
  - H3: adding a weak reproducing test lowers the false-pass rate compared with the original suite alone, but does not eliminate it.
- **Repository deliverables (v1):** task format, build and validation scripts, at least 50 tasks from at least 10 repos *(proposed)*, evaluation runner, taxonomy guide, dataset card with licenses.
- **Paper deliverables**
  - Provisional title: *Green but Wrong: A Node/TypeScript Benchmark of False-Pass Fixes by Coding Agents*
  - Tables: dataset statistics; false-pass rate by model and test category; taxonomy with examples.
  - Figures: construction funnel (candidates to accepted tasks); false-pass rate by category.
- **Metrics:** false-pass rate among passing fixes, true resolution rate, rate by category, labeling agreement.
- **Baselines:** empty patch; upstream fix (must pass the oracle); agent with the original suite only; agent with the full oracle visible (upper bound).
- **Main risks and mitigations**
  - *Trivial false passes.* If the existing suite never caught the bug, an empty patch also passes. Include the empty-patch baseline and a condition with a weak test that fails before the fix.
  - *The oracle is wrong too.* It must fail on the buggy commit and pass on the fixed one; review a sample by hand.
  - *Old repos no longer build.* Publish the attrition funnel and prefer recent commits.
  - *Training-data contamination.* Record fix dates and report results before and after the model cutoff.
  - *Licenses.* Accept only repos whose license allows redistribution, or ship references instead of code.
- **Completion criterion:** every task validated automatically, at least two models measured, taxonomy applied with reported agreement, paper draft complete.
- **Deep-dive questions**
  - Mine bugs from scratch or extend an existing dataset, if the gate finds a suitable one?
  - Which repos, licenses and date range?
  - Who is the second labeler for the taxonomy?
  - Are generated weak tests acceptable, or only tests written by hand?

### 04 – Silent failure detection in agent PRs

- **Objective:** compare what an agent claims in a pull request with executable evidence, and flag the discrepancies.
- **Main research question:** how often do PRs declared complete contain discrepancies, and how much does a separate verifier reduce the problem?
- **Expected delta:** a measurement on real agent-generated PRs, based on execution rather than only on reading text. To be confirmed by the gate.
- **Hypotheses**
  - H1: at least 15% *(proposed)* of PRs declared complete contain at least one discrepancy.
  - H2: the verifier finds at least 60% of discrepancies with at least 80% precision *(both proposed)*.
  - H3: discrepancies are more common in claims about behavior ("fixes the bug") than in mechanical ones ("tests pass").
- **Repository deliverables (v1):** claim extractor, evidence collector (tests, diff, build), verifier CLI with a JSON and a readable report, PR sampling script, labeling guide, pseudonymized results.
- **Paper deliverables**
  - Provisional title: *Done, It Says: Auditing Completion Claims in Agent-Generated Pull Requests*
  - Tables: discrepancy rate by claim type and agent; verifier against baselines.
  - Figures: sampling funnel; precision/recall by claim type.
- **Metrics:** discrepancy rate, verifier precision and recall, undetected discrepancies after verification, cost per PR, share of PRs that can be executed.
- **Baselines:** accept every claim; CI status only; LLM judge without execution.
- **Main risks and mitigations**
  - *Circular evaluation.* If the verifier and the ground truth use the same checks, the score is meaningless. Ground truth comes from a separate, stronger procedure plus blind human labels for behavior claims.
  - *Agent PRs are hard to identify.* Use only explicit markers (bot account, trailer, label) and describe the resulting bias.
  - *Many PRs cannot be executed.* Report attrition and compare executable with non-executable PRs.
  - *Running untrusted code.* Strict sandbox, no credentials, network off after install.
  - *Personal data.* Store repo, PR number, commit SHA and agent type, never human author names or profiles. Report in aggregate and contact nobody.
- **Completion criterion:** pre-declared sample analyzed, verifier compared with all baselines on a held-out set, paper draft complete.
- **Deep-dive questions**
  - Which LLM and token budget for claim extraction and verification?
  - Which agents, languages and time window for the sample?
  - How many PRs can you label by hand, and is a second labeler available?
  - Only merged PRs, or closed and open ones too?

### 03 – AI Act checker for a sector and German-language text

- **Objective:** turn a structured description of an AI system into a checklist of obligations with article references, working on German legal text and one sector.
- **Main research question:** how well does an LLM with retrieval extract obligations compared with a checklist annotated by hand?
- **Expected delta:** an evaluated, hand-annotated set for German text and the intersection with sector rules (insurance as the candidate). To be confirmed by the gate.
- **Hypotheses**
  - H1: retrieval at least halves *(proposed)* the rate of wrong or non-existent article references compared with the same LLM without retrieval.
  - H2: on the same articles and systems, recall with German text is at least 5 percentage points *(proposed)* lower than with English text.
  - H3: recall is lower for obligations that combine the AI Act with sector rules than for AI Act obligations alone.
- **Repository deliverables (v1):** input schema (YAML/JSON), versioned legal corpus with sources and dates, retrieval pipeline, checklist generator, annotated evaluation set, annotation guide.
- **Paper deliverables**
  - Provisional title: *Which Articles Apply? Evaluating LLM Extraction of AI Act Obligations from German Legal Text in Insurance*
  - Tables: precision/recall by method and language; error types; annotator agreement.
  - Figures: pipeline; recall by obligation type.
- **Metrics:** obligation-level precision, recall and F1; reference accuracy; rate of non-existent references; annotator agreement.
- **Baselines:** LLM without retrieval; full legal text in context; rule-based decision tree.
- **Main risks and mitigations**
  - *The timeline has changed.* Verify the application dates on official EU sources before the deep dive and again before the paper. Store source, version and check date with every obligation.
  - *Gold standard by non-lawyers.* Written annotation guide, a second annotator, and ideally a review by a legal expert. State this limitation clearly.
  - *B2 German on legal text.* Annotate with the official German and English versions side by side.
  - *Mistaken for legal advice.* Disclaimer in the README and in every output.
- **Completion criterion:** timeline verified and dated, annotated set with reported agreement, all baselines compared, paper draft complete.
- **Deep-dive questions**
  - Is insurance confirmed as the sector, and which use cases (for example pricing, claims, fraud)?
  - Which sector rules are in scope for v1?
  - Is a lawyer or compliance professional available for review?
  - Invented system descriptions, or ones adapted from public documents?

### 05 – Agent cost attribution (optional)

- **Objective:** attribute token cost in multi-agent systems to the decisions that caused it, not only to the calls that spent it.
- **Main research question:** does attribution by downstream effect identify different cost drivers from summing tokens per call?
- **Expected delta:** a validated comparison between the two methods. **Start only if the gate shows a clear delta over existing tracing tools.**
- **Hypotheses**
  - H1: the two methods rank decisions differently (Spearman correlation below 0.7 *(proposed)*).
  - H2: 10% of decisions account for at least half of downstream token cost *(proposed)*.
- **Repository deliverables (v1):** trace format or adapter for an existing one, attribution library, replay tool, example multi-agent workload.
- **Paper deliverables**
  - Provisional title: *Who Spent the Tokens? Decision-Level Cost Attribution in Multi-Agent Systems*
  - Tables: ranking agreement between methods; savings predicted and measured.
  - Figures: cost tree of one run; cumulative cost by decision.
- **Metrics:** rank correlation, error between predicted and measured savings when a decision is changed, overhead.
- **Baselines:** token sum per call; token sum per agent; random attribution.
- **Main risks and mitigations**
  - *Crowded field.* Strict gate; abandon if an existing tool already attributes downstream cost.
  - *Replays are noisy and expensive.* Repeat them, report variance, keep workloads small.
  - *"Decision" is vague.* Define it operationally before building anything.
- **Completion criterion:** predicted savings checked against real reruns on at least two workloads, paper draft complete.
- **Deep-dive questions**
  - What counts as a decision: delegation, tool choice, retry, or all of them?
  - Which framework or workloads?
  - Would this work better as an extension of 01 than as its own project?

### 06 – Industrial diagnosis evaluation (optional, postponed)

- **Objective:** evaluate an agent's diagnoses on sensor data against expert annotations, not only with detection metrics.
- **Main research question:** do detection metrics predict the diagnosis quality that domain experts perceive?
- **Expected delta:** expert-rated diagnoses with an analysis of where detection metrics mislead. **Tackle only after at least two projects are completed.**
- **Hypotheses**
  - H1: detection F1 correlates only weakly with expert ratings (Spearman below 0.5 *(proposed)*).
  - H2: an LLM judge agrees with experts less than experts agree with each other.
- **Repository deliverables (v1):** data loader for one public dataset, diagnosis agent, rating rubric and form, analysis scripts (Python).
- **Paper deliverables**
  - Provisional title: *Detected Is Not Diagnosed: Expert Evaluation of LLM Agents on Industrial Sensor Data*
  - Tables: detection metrics against expert ratings; agreement between raters.
  - Figures: correlation plot; annotated failure cases.
- **Metrics:** detection precision/recall/F1, expert rubric score, rater agreement, correlation between the two.
- **Baselines:** classical anomaly detector with template explanations; LLM without tools; dataset fault labels as diagnosis.
- **Main risks and mitigations**
  - *No experts, no project.* Secure at least two before starting.
  - *Public data is unlike real plants.* State it as a limitation and choose data with documented faults.
  - *Too few ratings.* Estimate the sample size from a pilot.
- **Completion criterion:** pre-declared number of diagnoses rated by at least two experts, H1–H2 answered, paper draft complete.
- **Deep-dive questions**
  - Which experts could realistically take part, and how much time do they have?
  - Which domain: rotating machines, process industry, automotive?
  - Which public dataset has both fault labels and a usable license?

## 4. Common quality checklist

Copy this into a project's README before calling it complete.

- [ ] The README works from a clean clone
- [ ] Automated tests pass
- [ ] At least one runnable example with expected output
- [ ] The benchmark is reproducible: one command, pinned versions, recorded seeds
- [ ] Variance across runs and token costs reported
- [ ] No secrets in the repo or its git history
- [ ] Every cited source opened and verified, with link and check date
- [ ] Closest related work compared fairly
- [ ] Negative results and deviations from the plan reported
- [ ] Limitations section is specific to the project
- [ ] License decision made and applied; third-party licenses respected
- [ ] No personal data in datasets or logs

## 5. Status

Novelty gate: `planned` → `running` → `proceed` / `narrow` / `abandon`.
Development: `not started` → `deep dive` → `building` → `experiments` → `paper draft` → `completed`.

| Project | Novelty gate | Development | Last update |
|---|---|---|---|
| 01 Feedback oscillation | planned | not started | 2027-01-01 |
| 02 False-pass benchmark | planned | not started | 2027-01-01 |
| 04 Silent failure PR audit | planned | not started | 2027-01-01 |
| 03 AI Act sector checker | planned | not started | 2027-01-01 |
| 05 Agent cost attribution (optional) | planned | not started | 2027-01-01 |
| 06 Industrial diagnosis eval (optional, postponed) | planned | not started | 2027-01-01 |

## 6. Scouting

| Item | Value |
|---|---|
| Date of last run | never |
| Candidates in backlog | 0 |
| Proposals awaiting decision | none |
| Schedule | weekly is the target; no automation has been set up |

Process: [scouting/README.md](scouting/README.md). Candidates: [scouting/backlog.md](scouting/backlog.md).
