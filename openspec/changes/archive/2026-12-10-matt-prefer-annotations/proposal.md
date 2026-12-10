# Proposal

## Why

Soft-collision and engineering allowlists already name Matt Pocock overlaps (`tdd`, `code-review`, `grilling`/`grill-me`, `diagnosing-bugs`), but Prefer tables and in-repo `## Companion` sections only document Superpowers. Agents may Prefer-away `pr-code-review`, thin-wrap Matt skills, or treat Matt as equal to Superpowers when both are installed. After complementary-boundary docs (#381) and prefer-lint (#379), Matt needs an explicit secondary Prefer / do-not-Prefer-away contract under Superpowers-first.

## What Changes

- Add a **Matt secondary Prefer** section to `docs/COMPANION_SKILLS.md` (routing when Matt overlaps; Superpowers remains primary where both exist)
- Expand soft-collision and **不 Prefer 掉** so `pr-code-review` is explicitly not Prefer-away vs Matt `code-review`
- Add or extend `## Companion` (Matt notes) only on true-overlap in-repo skills: `test-first-discipline`, `clarifying-question-discipline`, debug family (`analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit`), and `pr-code-review`
- Sync `companion-skills` OpenSpec requirements for Matt secondary Prefer and do-not-Prefer-away
- Deferred: Matt hard thin-wraps; residual incomplete overlaps noted in PR for human

## Capabilities

### New Capabilities

_(none)_

### Modified Capabilities

- `companion-skills`: Document Matt secondary Prefer routing under Superpowers-first; require do-not-Prefer-away for `pr-code-review` vs Matt `code-review`; Companion annotations on true-overlap skills only

## Impact

- `docs/COMPANION_SKILLS.md`
- `openspec/specs/companion-skills/` (via archive merge)
- Companion blurbs on listed in-repo skills (no Matt skills under `skills/`; no host dependency-id renames; no vendoring)
- Prefer lint remains Strong/Wired/Complementary SoT (Matt secondary section is narrative routing, not lint Prefer pairs)
