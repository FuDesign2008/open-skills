# Proposal

## Why

The last Strong Prefer-only companion mapping is still documentation-only: `feature-branch-closeout` Prefer Superpowers `finishing-a-development-branch` without a hard dependency. After test-first and completion-evidence thin-wraps, Strong should clear by wiring closeout the same way—without letting the companion’s local-merge menu replace `merge-discipline`.

## What Changes

- Convert `feature-branch-closeout` into a thin host: frontmatter `dependencies` adds Superpowers `finishing-a-development-branch` (keeping `merge-discipline` and `delivery-discipline`); prerequisite check aborts with install table; body may use companion finish habits while **in-repo overrides win** (four-option menu; Merge → `merge-discipline` not companion local merge; PR → `delivery-discipline`; Continue / worktree cleanup; Chinese triggers; identity).
- **Must not vendor** `skills/finishing-a-development-branch/`.
- Update Prefer table: closeout Strong → Wired; Strong Prefer-only tier empty; `delivery-discipline` stays Complementary for the same companion.
- Docs hygiene: link `2026-12-07-thin-wrap-completion-evidence` archive; refresh verification date on `COMPANION_SKILLS.md`.
- Host frontmatter graphs stay pointing at `feature-branch-closeout` only.
- Out of scope: delivery Wired wrap, Prefer lint/CI, host dependency-id renames, gstack, Wave1 4.2 CI smoke.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `feature-branch-closeout`: Thin-host + hard companion dependency; retain merge/delivery/menu overrides.
- `companion-skills`: Mark closeout as Wired; Strong Prefer-only empty; keep Complementary `delivery-discipline` → same companion; allowlists unchanged.

## Impact

- Skills: `skills/feature-branch-closeout/SKILL.md` (+ `reference.md` missing-notice table).
- Docs: `docs/COMPANION_SKILLS.md`, `AGENTS.md` dependency column, `docs/generated/skills-index.md`.
- Runtime: PDCA hosts that strong-depend on closeout abort stage-8 menu unless the companion is installed.
- External: `npx skills add https://github.com/obra/superpowers.git --skill finishing-a-development-branch` (or `--with-superpowers`).
