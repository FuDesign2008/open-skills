# Design

## Context

Prefer tables already list Wired and Complementary rows that share companions (`finishing-a-development-branch`, `verification-before-completion`). Lint from `prefer-companion-lint` already allows Complementary without hard deps. Docs still understate ownership splits, so agents may promote Complementary into frontmatter deps or confuse closeout vs delivery / completion-evidence vs runtime-verification. See proposal.md — Why.

## Goals / Non-Goals

**Goals**

- Make Complementary = soft Prefer (no hard-dep) unambiguous in COMPANION_SKILLS and skill Companion blurbs
- Name ownership when two in-repo skills Prefer the same companion across Wired + Complementary
- Extend `companion-skills` requirements so empty Strong + dual Complementary Prefer of a Wired companion is an allowed contract state

**Non-Goals**

- No new thin-wrap; no adding companions to `delivery-discipline` or `runtime-verification-discipline` frontmatter
- No Prefer table row removals/renames that would break prefer-lint
- No PDCA host dependency graph edits; no vendoring; no merge of protected branches

## Decisions

### D1 — Document ownership in Complementary section + soft-collision note

Add a short **Complementary boundaries** subsection (or prose under Complementary) that states:

1. Complementary Prefer never implies frontmatter hard dependency
2. Dual Prefer of `finishing-a-development-branch`: Wired `feature-branch-closeout` owns green-or-Pending gate, four-option menu, merge→`merge-discipline`; Complementary `delivery-discipline` owns need-delivery gate and PR/MR open/update
3. Dual Prefer of `verification-before-completion`: Wired `completion-evidence-discipline` owns evidence-before-claims thin host; Complementary `runtime-verification-discipline` owns WHERE/WHO/WHETHER environment execution and stays orthogonal

**Alternative considered:** Only update skill blurbs. Rejected — Prefer table readers may never open those skills.

### D2 — Spec delta on Prefer annotations + Complementary soft checks

MODIFIED Prefer-annotations requirement text to mention empty Strong MAY remain empty while Complementary may dual-Prefer a companion that is also Wired under a different in-repo skill. ADDED scenario(s) for dual Prefer ownership and orthogonality. Keep existing Complementary soft-check requirement; add a scenario that dual Prefer does not force Complementary into `dependencies`.

**Alternative considered:** New capability. Rejected — behavior belongs under existing `companion-skills`.

### D3 — Skill blurb sync only

Update Companion sections on `delivery-discipline` and `runtime-verification-discipline` to name the ownership/orthogonality sentence and point at COMPANION_SKILLS. Do not change versions unless description length requires a bump for clarity only; keep description Prefer wording; never add companion to `dependencies`.

## Risks / Trade-offs

- [Agents still thin-wrap] → Mitigation: explicit "MUST NOT hard-depend / no thin-wrap" in docs + constraints in this change; lint already fails if Complementary wrongly treated as Wired without deps only when Wired rows mismatch
- [Spec text drifts from Prefer table] → Mitigation: prefer-lint stays green; archive merges into main companion-skills spec
- [Stack on unmerged prefer-lint #379] → Mitigation: branch from prefer-lint tip; PR body states rebase after #379 merges

## Migration Plan

1. Land docs/spec/blurbs on `feat/complementary-boundary-docs`
2. Validate change → archive → open PR (base main or stack note)
3. After #379 merges, rebase if needed; no runtime install migration

## Open Questions

_(none — ownership frozen on card)_
