# Design

## Context

- Precedent: `brainstorm-workflow` hard-depends on external `brainstorming`, abort + install table, must not vendor.
- Upstream: Superpowers `test-driven-development` owns red–green–refactor detail.
- In-repo: `test-first-discipline` is the stable id for four PDCA hosts; must keep Chinese triggers and `test-suite-ensure` boundary.

## Goals / Non-Goals

**Goals:** Thin-host wrap; missing companion aborts; Prefer table moves TDD row to Wired; Purpose + AGENTS + archive-link hygiene; smoke notes in tasks.

**Non-Goals:** Wrap other Strong skills; change host `dependencies` lists to companion ids; matt Prefer; Prefer lint CI; vendor TDD; default-install `using-superpowers`.

## Decisions

1. **Keep skill id `test-first-discipline`** — hosts unchanged; companion is nested dependency.
2. **Delegate methodology to companion; overrides win** — pure docs + user-explicit skip; `test-suite-ensure` distinct; identity collision rules stay.
3. **Install table** — prefer `npx skills add https://github.com/obra/superpowers.git --skill test-driven-development`; also document `--with-superpowers`.
4. **Companion Prefer table** — move TDD from Strong Prefer-only to Wired (hard-dependent).
5. **Indirect host impact** — documented as expected; not a host graph edit.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Fresh installs without Superpowers fail PDCA execute | Docs + install flags; abort message is actionable |
| Upstream exceptions ≠ in-repo | Overrides section in SKILL.md |
| Purpose TBD left forever | Task to rewrite Purpose in this change |

## Migration

1. Ship skill + docs.
2. Users who only install open-skills: add Superpowers TDD (or `--with-superpowers`) before behavior-change PDCA execute.
3. No rename of host dependency entries.

## Open Questions

None blocking — settled in grilling + Stage 1–2.
