# Proposal

## Why

Agents reading Prefer tables can misread Complementary rows as hard dependencies, or confuse dual Prefer of the same companion (`finishing-a-development-branch`, `verification-before-completion`) across Wired vs Complementary skills. After prefer-lint CI landed, docs and `companion-skills` requirements need explicit ownership boundaries so Complementary stays soft and no accidental thin-wrap follows.

## What Changes

- Clarify in `docs/COMPANION_SKILLS.md` that Complementary Prefer does **not** hard-depend on companions
- Document dual-Prefer ownership: `feature-branch-closeout` (Wired) owns menu/merge overrides for `finishing-a-development-branch`; `delivery-discipline` (Complementary) owns need-delivery / PR-MR for the same companion
- Document that `runtime-verification-discipline` Complementary Prefer of `verification-before-completion` stays orthogonal to Wired `completion-evidence-discipline`
- Sync `companion-skills` OpenSpec requirements for empty Strong + Complementary dual-Prefer of the same companion
- Tighten Companion blurbs on `delivery-discipline` and `runtime-verification-discipline` if needed (no frontmatter companion deps; no new thin-wrap)

## Capabilities

### New Capabilities

_(none)_

### Modified Capabilities

- `companion-skills`: Add / adjust requirements so Complementary Prefer remains soft, dual Prefer of one companion across Wired + Complementary is allowed with documented ownership split, and empty Strong with Complementary dual-Prefer is valid

## Impact

- `docs/COMPANION_SKILLS.md`
- `openspec/specs/companion-skills/` (via archive merge)
- `skills/delivery-discipline/SKILL.md` Companion blurb (possible)
- `skills/runtime-verification-discipline/SKILL.md` Companion blurb (possible)
- Prefer lint must stay green (`npm run lint:prefer-companion`); no PDCA host dependency graph changes; no vendoring
