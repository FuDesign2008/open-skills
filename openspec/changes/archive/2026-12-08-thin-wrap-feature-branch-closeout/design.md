# Design

## Context

- Precedent: `completion-evidence-discipline` / `test-first-discipline` thin hosts.
- Upstream: Superpowers `finishing-a-development-branch` — verify tests → detect env → 3-option menu (local merge / PR / keep).
- In-repo: four-option menu; Merge → `merge-discipline`; PR → `delivery-discipline`; Continue + worktree cleanup; Chinese triggers.

## Goals / Non-Goals

**Goals:** Hard companion dep; Prefer closeout → Wired; Strong Prefer-only empty; docs archive links + verification date; smoke notes.

**Non-Goals:** Wire `delivery-discipline`; Prefer lint CI; host dep id renames; vendor companion; Wave1 4.2 as CI.

## Decisions

1. Keep id `feature-branch-closeout`; add companion to existing `dependencies`.
2. Overrides win: merge-discipline for protected merge; delivery-discipline for PR; four-option menu including Continue.
3. Companion used for complementary finish habits only where non-conflicting.
4. Install table: `npx skills add … --skill finishing-a-development-branch` and `--with-superpowers`.
5. Complementary `delivery-discipline` → same companion stays (not Wired this wave).

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Agents follow companion local merge | Explicit override + Spec scenario |
| Missing companion blocks PDCA stage 8 | Abort message + install flags |
| Dual Prefer of same companion (Wired closeout + Complementary delivery) | Documented; axes differ (menu vs delivery orchestration) |

## Migration

1. Ship skill + docs.
2. Install Superpowers finish skill (or `--with-superpowers`) before stage-8 closeout.
3. No host dependency renames.

## Open Questions

None — settled in grilling.
