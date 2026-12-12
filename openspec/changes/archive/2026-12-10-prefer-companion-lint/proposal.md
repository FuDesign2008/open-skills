# Proposal

## Why

Prefer / Wired / Complementary mappings in `docs/COMPANION_SKILLS.md` can drift from in-repo `skills/*/SKILL.md` frontmatter `dependencies` and Companion sections. Without a machine gate, thin-wrap and Prefer-only claims silently go stale. This change adds a Prefer-companion consistency lint and CI so PRs that touch Prefer sources fail closed on inconsistency.

## What Changes

- Add a Node lint script (`scripts/lint-prefer-companion.mjs`) that parses the Prefer tables in `docs/COMPANION_SKILLS.md` and scans in-repo skills for Companion / `dependencies` consistency
- Add `npm run lint:prefer-companion` and unit tests for the parser / rules
- Add a GitHub Actions workflow (or job) that runs the lint on PRs touching Prefer sources
- Extend `companion-skills` OpenSpec requirements so Prefer consistency is a durable behavior contract
- Document Complementary soft policy (Companion section presence; no hard-dep requirement) in design

## Capabilities

### New Capabilities

_(none)_

### Modified Capabilities

- `companion-skills`: Add requirements that Prefer table tiers stay consistent with in-repo skill frontmatter `dependencies` and Companion annotations, and that a machine lint + CI gate enforce those checks

## Impact

- `scripts/lint-prefer-companion.mjs` (+ tests)
- `package.json` scripts
- `.github/workflows/` (new or extended verify workflow)
- `docs/COMPANION_SKILLS.md` (SoT; may need clarifying notes only if lint docs warrant)
- `openspec/specs/companion-skills/` (archived delta merges into main specs)
- Possible skill frontmatter / Companion section fixes only to resolve Wired inconsistency (no PDCA host id renames; no Complementary thin-wrap)
