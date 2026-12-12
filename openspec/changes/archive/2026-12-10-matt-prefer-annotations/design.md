# Design

## Context

Prefer Strong/Wired/Complementary document Superpowers overlaps only. Soft-collision already lists Matt `tdd`, `code-review`, `grilling`/`grill-me` (and debug vs Superpowers `systematic-debugging`; Matt `diagnosing-bugs` is the Matt debug peer). Card `matt-prefer-docs` freezes Superpowers-first, Matt secondary, no Prefer-away of `pr-code-review`, deferred Matt thin-wraps. Stacks on complementary tip (`aed5c37` / #381) after prefer-lint (#379).

## Goals / Non-Goals

**Goals**

- Publish Matt secondary Prefer routing in COMPANION_SKILLS under Superpowers-first
- Annotate true-overlap in-repo skills with Companion / Matt notes
- Keep `pr-code-review` authoritative (do not Prefer-away)
- Keep prefer-lint green without treating Matt secondary rows as Wired/Complementary pairs

**Non-Goals**

- No Matt skills under `skills/`; no vendoring; no `*` install; no gstack
- No Matt hard thin-wraps (deferred)
- No PDCA host dependency graph renames; no merge of protected branches
- No Prefer-away of `pr-code-review` to Matt `code-review` or Superpowers review skills

## Decisions

### D1 — Matt secondary Prefer as narrative tier (not lint Prefer pairs)

Add `### Matt secondary Prefer` under the Prefer section. Rows document in-repo skill → Matt companion → routing (secondary when Superpowers covers the domain; soft coexistence otherwise). **Do not** add Matt companions to Strong/Wired/Complementary tables in this change — that would either imply hard-dep (Wired) or soft Prefer-primary (Complementary) and conflict with Superpowers-first + deferred thin-wraps.

**Alternative considered:** Put Matt under Complementary. Rejected — Complementary means Prefer companion habits as primary soft routing; Matt must stay secondary when Superpowers exists.

### D2 — True-overlap Companion annotations only

| In-repo | Matt | Note |
|---------|------|------|
| `test-first-discipline` | `tdd` | Wired Superpowers TDD wins; Matt secondary for seams/tests guidance; no Matt thin-wrap |
| `clarifying-question-discipline` | `grilling`, `grill-me` | Complementary Superpowers `brainstorming` first; Matt multi-Q frontier is secondary; one-per-turn discipline not Prefer-away |
| `analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit` | `diagnosing-bugs` | Complementary Superpowers `systematic-debugging` first; Matt diagnosis loop secondary |
| `pr-code-review` | `code-review` | **Do not Prefer-away**; Matt dual-axis habits already absorbed; companion remains optional supplement |

**Alternative considered:** Annotate every engineering allowlist id. Rejected — card says only true overlaps; residual incompletes go to PR for human.

### D3 — Spec delta on Prefer annotations + soft collision

MODIFIED Prefer-annotations requirement: Matt secondary Prefer documented; Superpowers-first when both exist; `pr-code-review` MUST NOT Prefer-away vs Matt `code-review`. Soft-collision requirement MAY reference Matt secondary Prefer. No new lint obligation for Matt secondary tables.

## Risks / Trade-offs

- [Agents still Prefer Matt over Superpowers] → Mitigation: explicit Superpowers-first + secondary wording in docs and skill blurbs
- [Future lint parses Matt table as Complementary] → Mitigation: section title and prose state Matt is not Strong/Wired/Complementary SoT; prefer-lint unchanged
- [Incomplete Matt overlaps (pr, research, retro, …)] → Mitigation: PR residual list for human; deferred thin-wraps

## Migration Plan

1. Land docs + Companion blurbs on `feat/matt-prefer-docs` from complementary tip
2. Validate → archive → open PR (stack #379+#381 in body); do not merge

## Open Questions

_(none — frozen on card; residuals deferred to human)_
