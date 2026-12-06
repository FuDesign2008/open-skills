# Design

## Context

- Precedent: `test-first-discipline` → `test-driven-development` thin host (hard dep, abort + install table, must not vendor).
- Upstream: Superpowers `verification-before-completion` owns the evidence-before-claims gate (identify → run → read → verify → claim).
- In-repo: `completion-evidence-discipline` is the stable id for PDCA hosts / `staged-review-flow`; must keep Chinese triggers, opened-UI screenshot inspection, Executed/Pending honesty, and orthogonality vs `runtime-verification-discipline`.

## Goals / Non-Goals

**Goals:** Thin-host wrap; missing companion aborts; Prefer table moves completion-evidence row to Wired; smoke notes in tasks; hosts keep in-repo dependency id.

**Non-Goals:** Wrap `feature-branch-closeout`; change host `dependencies` lists to companion ids; matt Prefer; Prefer lint CI; vendor the companion; default-install `using-superpowers`; CI for dual-flag smoke.

## Decisions

1. **Keep skill id `completion-evidence-discipline`** — hosts unchanged; companion is nested dependency.
2. **Delegate gate methodology to companion; overrides win** — opened-UI image rules; Executed/Pending with `staged-review-flow`; orthogonality to `runtime-verification-discipline`; identity + Chinese triggers.
3. **Install table** — prefer `npx skills add https://github.com/obra/superpowers.git --skill verification-before-completion`; also document `--with-superpowers`.
4. **Companion Prefer table** — move completion-evidence from Strong Prefer-only to Wired; Strong Prefer-only left is closeout only.
5. **Indirect host impact** — documented as expected; not a host graph edit.
6. **Wave1 task 4.2** — optional manual dual-flag smoke note in tasks; not a CI gate.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Fresh installs without Superpowers fail PDCA verify | Docs + install flags; abort message is actionable |
| Upstream lacks opened-UI rules | Overrides section in SKILL.md owns screenshot inspection |
| Complementary `runtime-verification-discipline` still Prefers same companion | Keep Complementary row; axes stay orthogonal |

## Migration

1. Ship skill + docs.
2. Users who only install open-skills: add Superpowers `verification-before-completion` (or `--with-superpowers`) before verification/completion claims under PDCA.
3. No rename of host dependency entries.

## Open Questions

None blocking — settled in grilling + Stage 1 confirm.
