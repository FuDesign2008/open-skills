## Why

Open-skills ships opinionated workflow and discipline skills, while widely used companion ecosystems (Superpowers, Matt Pocock skills) cover overlapping habits with different names and routing. Today users must discover, install, and reconcile those sources manually; `brainstorm-workflow` already depends on external `brainstorming` but there is no documented companion policy, no curated install allowlists, and no **Prefer** guidance when both bodies apply. Wave 1 establishes a hybrid strategy: companion install via `npx skills`, no vendoring, thin in-repo hosts only where already agreed (`brainstorm-workflow`), and explicit Prefer tables—without deleting in-repo skills or rewriting PDCA host dependency graphs.

## What Changes

- Add `docs/COMPANION_SKILLS.md`: companion purpose, npx allowlists (14 Superpowers + 27 Matt Pocock), Prefer table (Superpowers-first), soft name-collision notes, marketplace optional note, Wave 1 scope (host deps unchanged; gstack out of scope).
- Link from `README.md` install section and `docs/INSTALL.md`.
- OpenSpec: new capabilities `companion-skills` (policy, Prefer rules, no vendor, wave boundaries) and `install-skills` (documented `--with-superpowers` / `--with-mattpocock` flags for `scripts/install-skills.mjs`).
- Wave 1 follow-ons (tracked in `tasks.md`, not all in this docs-only slice): Prefer frontmatter annotations on mapped in-repo skills; install-script flags implementation.

## Capabilities

### New Capabilities

- `companion-skills`: Hybrid companion policy—authorized sources (`obra/superpowers`, `mattpocock/skills` only; gstack excluded), no vendoring, Superpowers-first Prefer table, soft routing overlaps, `pr-code-review` remains authoritative, Wave 1 does not change PDCA host `dependencies`.

### Modified Capabilities

- `install-skills`: Optional companion bundles via `--with-superpowers` and `--with-mattpocock` with fixed skill allowlists matching documentation.

## Impact

- New: `docs/COMPANION_SKILLS.md`, `openspec/changes/companion-skills-wave1/**`
- Update: `README.md`, `docs/INSTALL.md` (short links only)
- Out of scope Wave 1: `skills/*/SKILL.md` Prefer edits, `scripts/install-skills.mjs` implementation, skill deletion, host dependency graph changes
- External runtime: companion skills installed from public GitHub sources via `npx skills`, not copied into `skills/`