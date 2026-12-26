# Distill Session Reference

## Evidence Record

```text
Task prompt:      [verbatim]
Weak output:      [full relevant output/tool trace]
Observable gap:   [specific wrong action or result]
Strong output:    [full relevant output/tool trace]
Evidence limits:  [what is missing and cannot be inferred]
```

## Rule Card

```text
Rule name:
Trigger: [observable condition]
Action:  [one verifiable action]
Because: [root-cause link]
Test:    [how an observer checks execution]
Scope:   [task fact / context strategy / general method]
```

## Attribution And Integration Table

| Candidate | Counterfactual result | Capability vs prompt gap | Scope level | Decision |
|---|---|---|---|---|
| [behavior] | [alone prevents failure?] | [tool/env vs instruction] | [level] | [minimum / contributing / omit] |

Integrate only minimum and proven contributing rules. Record each edit as: target skill, existing section or new small entry, rule card placement, duplicate removed, and version bump.

## Validation Report

```text
Case type:        original failure / prior pass / adjacent or novel case
Model & settings: [identical across A/B except target skill]
Prompt:           [verbatim task]
Result:           [observed output or test evidence]
Verdict:          FIXED / BETTER BUT STILL WRONG / NO CHANGE / REGRESSION / PENDING
Next action:      [keep / narrow / return to attribution / inspect trigger]
```

## Minimal Extraction Prompt

Use on the strong model immediately after a task when traces are available:

```text
Answer from what actually happened, not an idealized retrospective:
1. What did you inspect first, and what did you ignore?
2. Where did you nearly choose a wrong approach and correct it?
3. Which constraints did you hold simultaneously?
4. What did you deliberately not do?
5. What ordering did you choose and why?
6. Which step is essential if removed?
7. What is the simplest plausible wrong answer?
8. Give 3-7 candidate rules, each with trigger, single action, and observable test.
```
