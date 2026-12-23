# Proposal: Skill Slimming Pilot (PR 1)

## Why

Compared with `mattpocock/skills` (`writing-for-agents` + `SKILL-MECHANICS.md`), `open-skills` exhibits severe `SKILL.md` sprawl (median 103 / avg 147.1 / max 607 lines) and high prompt overhead from duplicated guardrails (`Quick Reference`, `Red Flags`, `Common Mistakes`), inline conditional branches, and runtime `Prerequisite Skill Check` boilerplate.

## What Changes

1. **Pilot slimming of `git-conflict-resolve` (607 → ≤150 lines)**: keep the Y.0–Y.6 spine and confidence tiers in `SKILL.md`, disclose conditional branches (`diff3` trap, build-artifact rules, rule library, templates, error recovery) to `reference.md`, and offload pair-first conflict-marker scanning to `scripts/check-conflict-markers.mjs`.
2. **Pilot slimming of `solve-workflow` (412 → ≤180 lines)**: retain the 8-stage PDCA host and YAML frontmatter `dependencies:`, remove runtime `Prerequisite Skill Check` / `Quick Reference` / `Red Flags` / `Common Mistakes` boilerplate, and disclose conditional branches (Path selection, Stage 1 exceptions, `ai-proxy`, Figma pixel branch, `leader` role dispatch, frozen-card evidence) to `BRANCHES.md`.
3. **Installer & index infrastructure**: add frontmatter `dependencies:` transitive resolution and post-install verification to `scripts/install-skills.mjs`; add `disable-model-invocation` support to `scripts/gen-skill-docs.mjs` (preparing for PR 2's context-load governance).
4. **Spec delta**: update `workflow-contract-sync` so dependency verification can be satisfied by frontmatter `dependencies:` + installer enforcement rather than runtime `Prerequisite Skill Check` prompt boilerplate.

## Impact

- Affected skills: `skills/git-conflict-resolve/`, `skills/solve-workflow/`
- Affected scripts: `scripts/install-skills.mjs`, `scripts/gen-skill-docs.mjs`
- Generated docs: `docs/generated/skills-index.md`
- PR 2 (separate follow-up) will introduce `open-skills-router` and batch `disable-model-invocation: true` governance.
