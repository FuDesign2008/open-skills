---
name: distill-session
version: "3.0.0"
user-invocable: true
description: "Use when extracting implicit reasoning from model session traces into reusable rules for weaker models and validating those rules. Triggers — 「提炼经验」「蒸馏会话」「提取规律」「为什么它做对了」「强弱模型差异」 / distill session, extract patterns, implicit reasoning. Do NOT use for ordinary retrospectives without traces or direct task execution."
---

# Distill Session — Extract, Attribute, Validate

> Preserve the evidence first, isolate the behavior that caused success, and prove the rule on outcomes rather than answer length.

## 1. Capture Evidence

Keep the exact task prompt, full weak-model output or trace, observable defects, and strong-model output/tool trace. If the user supplies only a vague summary, do not invent implicit reasoning: list the specific traces, diffs, or tool records needed, extract only what is supported, and mark the rest pending.

Work in memory by default, or write a report only where the user asks. Never require a host-specific storage directory.

## 2. Extract Candidate Reasoning

Use these prompts on the actual traces, not a cleaned-up story:

1. What was read or inspected before the first action, and what was deliberately skipped?
2. What near-miss, wrong start, or pivot occurred, and which constraint caused the correction?
3. Which facts, types, ownership relationships, or constraints were held together?
4. What ordering was chosen, and which dependencies made it necessary?
5. What was deliberately not done: extra refactor, scope expansion, speculative feature?
6. Which single step, if removed, breaks the result? Which steps are optional?
7. What is the simplest plausible wrong answer that still looks competent, and where exactly does it diverge?
8. Express the remaining candidates as 3–7 single-action instructions with observable triggers.

## 3. Attribution Test

For each candidate behavior, answer:

- **Counterfactual value:** If the weak model performed this behavior and changed nothing else, would the failure be prevented? Separate minimum-cause candidates from contributing or decorative steps.
- **Capability or prompt gap:** Does success require a tool, environment permission, or information the weaker model lacks? Tool/capability gaps call for environment or tooling changes; prompt rules must not demand unavailable tools unconditionally. Conditional rules need a native fallback.
- **Scope level:** Classify the rule as a task-specific fact, a repository/context strategy, or a general method. Keep narrow facts in examples or repo guidance; generalize only to the level supported by evidence.

Output six fields: root cause, minimum rule, contributing factors, non-essential steps to omit, capability-vs-prompt gap, and scope level.

## 4. Form Testable Rules

Every rule must have all five properties: one concrete action, third-party verifiability, an observable trigger, minimal wording, and causal link to the attributed failure. Write a compact card: `Trigger / Action / Because / Test / Scope`.

Validate candidates before integration with a controlled comparison: hold model, context, tools, and evaluation method fixed, vary only the rule, and run repeated trials. Measure target failure cases and previously passing regression cases. Detailed or longer prose is not evidence.

## 5. Integrate Selectively

Choose each rule's target skill by scope; do not append every rule to several workflows. Prefer merging into an existing step or replacing vague text over adding a parallel section. Check existing rules for duplicates and conflicts, follow the target repository's skill-authoring workflow, and bump the target skill version appropriately.

Examples of target choice: root-cause diagnosis rules fit a debugging skill such as `debug-workflow`; multi-stage problem-solving policy may fit `solve-workflow`; a narrow project convention belongs in repository guidance rather than a universal skill. Leave unrelated target skills unchanged. Save reusable reports only at user-approved paths.

## 6. Validate on Outcomes

Re-run the exact original failing task with the weaker model and the updated skill, then run relevant previously passing cases and at least one adjacent/new case when testing a generalized rule. Compare the specific failure dimension.

Report one verdict per case:

- **FIXED**: target defect resolved and regressions pass.
- **BETTER BUT STILL WRONG**: presentation improved, target mechanism still wrong; return to Phase 3.
- **NO CHANGE**: rule did not trigger or exceeds capability; inspect trigger and scope.
- **REGRESSION**: previously correct behavior broke; remove or narrow the rule and re-test.

When runtime execution is unavailable, mark validation `PENDING` with the exact prompt, model/context settings, and comparison command required. Do not claim FIXED from static inspection alone.

## Output And Reference

For full reports, use the trace summary, rule cards, integration table, and validation template in [reference.md](reference.md). Do not use this workflow for ordinary daily retrospectives without behavior traces or to perform the original coding task itself.
