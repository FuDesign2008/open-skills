---
name: debug-workflow
version: "3.0.0"
user-invocable: true
description: "Use when non-trivial bugs, errors, crashes, wrong outputs, or failed fixes need root-cause evidence before code changes. Triggers — 「排查 bug」「定位根因」「报错」「崩溃」「行为异常」「修了还是不行」 / systematic debugging, root cause analysis, bug investigation. Do NOT use for trivial one-step typos, pure explanations, or end-to-end feature delivery."
---

# Debug Workflow — Root-Cause First

> Treat the symptom as the entry point, not the conclusion. Establish the causal mechanism before choosing a fix.

## Core Contract

Identify the specific mechanism and location of the root cause before editing product code. A reproduced failure proves behavior is wrong; a causal trace explains why. Temporary diagnostic instrumentation is allowed: label it as temporary, keep it minimal, and remove or revert it before completion.

Optional helpers can accelerate evidence gathering when already installed, but none are required to run this workflow.

## 1. Reproduce

State the gap between expected and actual behavior. Proceed when either condition holds:

- You run the failing path and observe the wrong result; or
- You trace exact inputs through code and confirm the failure path statically.

Record input, actual result, expected result, and determinism. If neither bar is met, ask for a minimal reproduction or add targeted temporary instrumentation to capture the missing fact. Do not build hypotheses from a bug report alone.

## 2. Locate

Trace backward from where the symptom appears until you reach where the broken assumption originates:

1. Name the file and line that emit the error or wrong value.
2. Ask why that value is wrong and find where it was produced.
3. Cross function, module, process, cache, and service boundaries along the data or control flow.
4. Continue from the wrong value to the wrong intent, lifecycle, ordering, or contract.

Keep the symptom location and root-cause location separate. Trace enough links to explain how A produces B and B produces the reported outcome.

## 3. Hypothesize

Write a falsifiable mechanism, the supporting evidence, and a prediction that distinguishes it from alternatives. Check that it explains all important observations, including intermittency and why other components behave as seen.

- **HIGH**: end-to-end path traced, exact location identified, mechanism explains the evidence.
- **MEDIUM**: mechanism plausible, one chain link unverified.
- **LOW**: candidate direction only.

Before a production edit, verify the mechanism with evidence and reach HIGH confidence. Use MEDIUM hypotheses for diagnosis only: run the stated discriminating check first, and edit production code only after it confirms the mechanism and its key chain links. Otherwise continue tracing. When LOW, return to location or gather targeted evidence.

## 4. Fix

Make the smallest change that removes the demonstrated mechanism. Keep changes to causal-chain files and state explicitly when behavior for other callers changes. Follow the repository's comment conventions for a non-obvious mechanism.

Preserve causal information: correct the producer, ordering, ownership, or contract rather than hiding the error, defaulting away its cause, or bypassing type checks. For non-trivial changes, work in an isolated branch or worktree and follow the repository's edit and test rules.

## 5. Verify

Run all four checks and report their evidence:

1. The original Phase 1 failure now passes.
2. Two adjacent cases pass, chosen from boundaries and the other branches affected by the fix.
3. Relevant existing tests pass, or run a direct normal-behavior check when no tests exist.
4. Callers and consumers of changed behavior are reviewed for compatibility.

A failed verification means the understanding is incomplete: return to Phase 2 with the new evidence rather than stacking another fix.

## Failure Recovery

After **two failed fixes on the same hypothesis**, mark that hypothesis invalidated and choose a new direction from a different root-cause category, such as data origin, timing, ownership, configuration, environment, or lifecycle.

After **three cumulative failed fix cycles**, stop editing. Restore only the changes made during this debugging session, preserve user work, and report each attempt, confirmed facts, missing observations, and the concrete evidence needed to continue.

## Output And Boundaries

Use the templates and worked example in [reference.md](reference.md) when reporting a full investigation. For a short diagnosis, report the reproduction, causal chain, mechanism, minimal fix, and verification evidence without extra narration.

Do NOT use this protocol for a direct one-step typo, a pure code explanation, or full feature delivery. Route broad feature work to the user's normal planning workflow.

## Optional Enhancements

When available, `runtime-evidence-debug` can provide deeper instrumentation and evidence-tier guidance, and `systematic-debugging` can complement general debugging discipline. Their absence never blocks Phases 1–5. Follow the current repository's worktree, test, and external-side-effect rules throughout.
