# TASKS: operational plan

This file is the single source of truth for what happens next. The status table is updated after each completed phase.

- Numeric thresholds marked *(proposed)* are starting points. They are confirmed in the deep dive and frozen before any data is collected.
- No related work is cited here. Citations appear only after the novelty gate, in each project's `docs/novelty-check.md`.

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
| 01 | Smallest scope: it analyzes public recordings, so it needs no sandbox and no model budget. It builds the tools for reading and comparing agent runs. |
| 02 | Builds the sandbox, run logs and cost accounting, plus the key method: an independent oracle that tells "tests pass" apart from "problem solved". |
| 04 | Needs the sandbox, the oracle method and the false-pass taxonomy from 02. Real PRs are messier than curated tasks, so it comes after them. |
| 03 | Technically independent. It depends on regulatory verification and a hand-annotated gold standard, so those can be prepared while 04 runs. |
| 05 | Only if its novelty gate shows a clear delta, because tracing is a crowded field. |
| 06 | Only after at least two projects are completed, and only with access to domain experts. |

**Trade-off to decide:** 03 has the strongest Munich angle but comes last. If that angle becomes a priority, it could move ahead of 04 without breaking any dependency.

## 3. Projects

### 01 – Feedback oscillation

> Narrowed on 2027-01-01 after the [novelty check](01-feedback-oscillation/docs/novelty-check.md). It now analyzes recorded runs instead of running an agent.

- **Objective:** find out whether an agent returning to an already rejected version of the code is a good moment to stop the run.
- **Main research question:** is stopping at such a return better than stopping the same share of runs at random?
- **Expected delta:** the rate of returns in TypeScript repositories, measured on code content, and the first controlled test we know of as a stop signal.
- **Hypotheses**
  - H1: at least 5% *(proposed)* of eligible runs return to a rejected code state.
  - H2: after a return, runs succeed at least 10 percentage points *(proposed)* less often than matched runs at the same point.
  - H3: stopping at the first return loses fewer successes than a step limit that saves the same number of tokens.
- **Repository deliverables (v1):** trace reader, code-state rebuilder, return detector, stop-rule simulator, analysis command, small example.
- **Paper deliverables**
  - Provisional title: *Back to a Rejected Fix: Code-State Returns as a Stop Signal for TypeScript Coding Agents*
  - Tables: data funnel; return rate by framework and model; stop rules compared.
  - Figures: example run; success after a return against matched runs; tokens saved against successes lost.
- **Metrics:** return rate, success gap to matched runs, lost successes at equal savings, tokens saved, detector precision, rebuildable share.
- **Baselines:** matched random stopping; step limit with equal savings; alternating-action detector as in OpenHands; never stopping.
- **Main risks and mitigations**
  - *The data hides the problem.* The dataset paper says runs that hit the step limit were removed. Treat rates as a lower bound and check each release.
  - *Code states cannot be rebuilt,* mainly because of edits through the shell. The pilot measures this before anything else is built.
  - *The signal reflects task difficulty.* Repeat the comparison between runs of the same task.
  - *The signal does not help.* Plausible given earlier work, and publishable as a negative result.
  - *Someone publishes first.* Repeat the search before the main analysis and before the paper.
- **Completion criterion:** H1–H3 each answered with confidence intervals on held-out data, results regenerated by one command, paper draft complete.
- **Pilot result (2027-01-01):** 6 of 565 eligible runs return to rejected code (1.1%), and only 29% of the runs the detector reported were real returns. H1 is not supported. See the [pilot report](01-feedback-oscillation/docs/pilot.md).
- **Decision (2027-01-01):** close 01 with a short [paper](01-feedback-oscillation/PAPER.md) on the negative result. H2 and H3 stay open, and the planned main analysis and stop-rule simulator are dropped.
- **Next step:** a second person does the blind check, and its agreement goes into the paper.
- **Deep-dive questions**
  - Which dataset releases, and did each one remove runs that hit the step limit?
  - Should going back to the original code count as a stop signal?
  - Who labels part of the hand-checked sample as a second person?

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
| 01 Feedback oscillation | narrow (confirmed) | paper draft, second check open | 2027-01-01 |
| 02 False-pass benchmark | planned | not started | 2027-01-01 |
| 04 Silent failure PR audit | planned | not started | 2027-01-01 |
| 03 AI Act sector checker | planned | not started | 2027-01-01 |
| 05 Agent cost attribution (optional) | planned | not started | 2027-01-01 |
| 06 Industrial diagnosis eval (optional, postponed) | planned | not started | 2027-01-01 |

## 6. Scouting

| Item | Value |
|---|---|
| Date of last run | never |
| Candidates in backlog | 1 (S-001, own idea, not from a run) |
| Proposals awaiting decision | none |
| Schedule | weekly is the target; no automation has been set up |

Process: [scouting/README.md](scouting/README.md). Candidates: [scouting/backlog.md](scouting/backlog.md).
