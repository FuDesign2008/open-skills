# Proposal

## Why

Wave 1 companion Prefer annotations do not change runtime: `test-first-discipline` still runs its in-repo methodology when Superpowers is absent, so “prefer open-source companions” is documentation-only. We need the first **strong thin-wrap** so missing `test-driven-development` hard-fails with install guidance, matching `brainstorm-workflow` → `brainstorming`.

## What Changes

- Convert `test-first-discipline` into a thin host: frontmatter `dependencies` includes Superpowers `test-driven-development`; prerequisite check aborts with install table; body delegates red–green–refactor methodology to the companion and retains in-repo overrides (user-explicit skip, pure-docs exception, `test-suite-ensure` boundary, Chinese triggers, PDCA host contract).
- **Must not vendor** `skills/test-driven-development/`.
- Update Prefer / Wired language in `docs/COMPANION_SKILLS.md` for this skill; fix archive link; link from `AGENTS.md`; replace `companion-skills` Purpose TBD.
- Record smoke acceptance: missing companion → abort; with companion installed → dependency check passes.
- Host frontmatter graphs (`solve-workflow` / `opsx-*` / `jira-fix-*`) stay pointing at `test-first-discipline` only (indirect companion requirement).
- Out of scope: matt Prefer, other strong wraps, Prefer lint/CI, gstack, installing `using-superpowers` by default.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `test-first-discipline`: Thin-host + hard companion dependency on `test-driven-development`; abort when missing; retain in-repo boundary overrides.
- `companion-skills`: Mark `test-first-discipline` as Wired (already hard-dependent), not Prefer-only Strong; document Purpose; keep allowlists.

## Impact

- Skills: `skills/test-first-discipline/SKILL.md` (+ optional `reference.md` for missing-notice install table).
- Docs: `docs/COMPANION_SKILLS.md`, `AGENTS.md`, `docs/generated/skills-index.md` (regen), `openspec/specs/companion-skills/spec.md` Purpose.
- Runtime: PDCA hosts that strong-depend on `test-first-discipline` will abort stage-6 behavior work unless Superpowers TDD skill is installed locally.
- External: `npx skills add https://github.com/obra/superpowers.git --skill test-driven-development` (or `--with-superpowers` bundle).
