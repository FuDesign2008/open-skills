# Design

## Context

Prefer SoT is `docs/COMPANION_SKILLS.md` (Strong / Wired / Complementary markdown tables). Wired thin hosts already hard-depend on companions via frontmatter; Complementary rows are soft Prefer guidance only. Existing lints (`lint:skill-description`, `lint:deid`) provide the Node + `node:test` pattern to follow. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- Parse Prefer tables + scan `skills/*/SKILL.md` and fail on the three inconsistency classes in the frozen card
- Soft Complementary policy: require Companion section presence; do **not** require hard dependencies
- Wire npm script + path-filtered CI

**Non-Goals:**

- Thin-wrapping Complementary skills
- Renaming PDCA host skill ids (F4)
- Vendoring companions / gstack
- Changing host dependency graphs except fixing Wired table↔frontmatter mismatches

## Decisions

### D1: Single Node ESM script with exported pure helpers

- **Choice:** `scripts/lint-prefer-companion.mjs` exports parse/check helpers; CLI is the default entry when run as main. Unit tests import helpers via `node:test`.
- **Why:** Matches `lint-skill-deidentification.mjs` pattern; keeps CI and local identical.
- **Alt:** Separate package / TypeScript — rejected (repo is plain Node scripts).

### D2: Prefer markdown as sole SoT

- **Choice:** Parse `docs/COMPANION_SKILLS.md` section headings `### Strong`, `### Wired`, `### Complementary` and pipe tables with backtick skill ids.
- **Why:** Frozen decision; docs already owned by companion-skills.
- **Alt:** YAML sidecar — rejected (dual SoT drift).

### D3: Known companion allowlist from the same doc

- **Choice:** Parse Superpowers (14) and Matt (27) allowlist sections from `COMPANION_SKILLS.md` to classify hard-deps as companions.
- **Why:** Avoid hardcoding a second list that drifts from install policy.
- **Alt:** Hardcoded arrays in the script — rejected unless parser proves too fragile; keep parser primary.

### D4: Complementary soft severity

- **Choice:** Missing `## Companion` on a Complementary-listed in-repo skill is a **hard error**. Missing companion in `dependencies` for Complementary is **not** an error (by design).
- **Why:** Card allows "warn or require"; requiring the Companion section gives CI teeth without forcing thin-wrap.
- **Alt:** Warn-only Companion section — weaker for PR gate; document choice here so future changes are intentional.

### D5: Hard-dep reverse check tier

- **Choice:** If frontmatter depends on an allowlisted companion, the (skill, companion) pair MUST appear in Wired, Strong, or Complementary. Hard dependencies SHOULD be Wired; listing only under Complementary while hard-depending is allowed for reverse-presence but Wired check still owns thin-wrap correctness.
- **Why:** Card rule (3) "as appropriate"; presence across tiers prevents silent hard-deps outside Prefer SoT.

### D6: CI path filter

- **Choice:** New workflow `.github/workflows/prefer-companion-verify.yml` on `pull_request` paths: `docs/COMPANION_SKILLS.md`, `skills/**/SKILL.md`, `scripts/lint-prefer-companion.mjs`, `scripts/lint-prefer-companion.test.mjs`, `package.json`.
- **Why:** Cheap; mirrors `deid-verify.yml`. Full `node --test` already covers unit tests via `tests.yml`.
- **Alt:** Always-on job on every PR — unnecessary cost.

### D7: No host graph changes unless Wired mismatch

- **Choice:** First run against tip; if Wired already matches (current tip does), ship lint only. If mismatch appears, fix skill frontmatter to match table and report in PR — never rename host ids.

## Risks / Trade-offs

- [Markdown table drift / prose rows] → Mitigation: parser requires backtick ids; empty Strong prose without a table is OK (zero Strong rows).
- [Multi-skill cells / multi-companion cells] → Mitigation: split on commas; extract all `` `name` `` tokens per cell.
- [False positive on in-repo deps] → Mitigation: only flag deps that appear in Superpowers/Matt allowlists.
- [Complementary skills named as host phases e.g. `solve-workflow` plan/execute] → Mitigation: map left-cell primary skill id tokens in backticks only; ignore non-backtick prose.

## Migration Plan

1. Land script + tests green on current Prefer table
2. Add npm script + CI workflow
3. Archive OpenSpec change on same tip as implementation
4. Rollback: remove workflow + npm script + script files; Prefer doc unchanged

## Open Questions

_(none — Complementary soft policy fixed in D4)_
