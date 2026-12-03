## Context

Stage agreements: companions are **obra/superpowers** (14 skills, exclude `using-superpowers`) and **mattpocock/skills** (27 engineering + productivity skills, no misc/in-progress). **gstack** is explicitly out of scope. Pattern precedent: `brainstorm-workflow` strong-depends on external `brainstorming` without vendoring (`openspec/changes/archive/2026-08-11-add-brainstorm-workflow`). Wave 1 is documentation + behavioral contracts for install flags and Prefer annotations; it does not remove in-repo counterparts or alter solve/opsx/jira-fix host dependency lists.

## Goals / Non-Goals

**Goals:**

- Document install paths with explicit npx allowlists and future `install-skills.mjs` flags.
- Encode Superpowers-first Prefer mapping: Strong, Wired (`brainstorm-workflow` → `brainstorming`), and Complementary overlaps.
- State soft collisions (routing hints, not hard name bans).
- Note marketplace/plugins as optional where hooks exceed `npx skills` (e.g. Superpowers plugin).
- Keep `pr-code-review` as in-repo authority (not Prefer-away).

**Non-Goals:**

- Vendoring or mirroring companion repos under `skills/`.
- gstack or third companion catalogs.
- Wave 1: deleting duplicate in-repo skills, changing host `dependencies`, or rewriting PDCA bodies to scan companions.
- Thin-wrap hosts beyond existing `brainstorm-workflow`.

## Decisions

1. **Hybrid install, no vendor** — Companions live in user global skill dirs via `npx skills add` from public URLs; this repo documents sources and allowlists only.

2. **Superpowers-first Prefer** — When both apply, route to the listed companion unless the row says otherwise; Strong rows mean the companion is the default execution path for that habit.

3. **Wired not duplicated** — `brainstorm-workflow` remains the only in-repo thin host; do not add new Superpowers wrapper hosts in Wave 1.

4. **`pr-code-review` retained** — Companion `code-review` / `requesting-code-review` complement but do not replace in-repo merge/review authority.

5. **Install surface** — Prefer `node scripts/install-skills.mjs` with optional `--with-superpowers` / `--with-mattpocock`; raw `npx skills add` documented for manual installs. Marketplace optional footnote only.

6. **Deidentification** — Docs and specs use `example.com` and public GitHub URLs only; no internal hostnames.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Users install full upstream repos and get extra skills | Document explicit allowlists; flags install named skills only |
| Prefer annotations drift from docs | Single source: `COMPANION_SKILLS.md` + `companion-skills` spec; grep Prefer in Wave 2 CI |
| Name similarity confuses routing | Soft collision section; no hard rename in Wave 1 |
| Superpowers plugin vs npx gap (hooks) | Optional marketplace note in docs |

## Migration Plan

- Additive documentation and OpenSpec change only.
- Rollback: remove change folder, doc, and README/INSTALL links.

## Open Questions

- Wave 2: whether to add lint for Prefer frontmatter vs spec table.
- Whether Matt subset flags split engineering vs productivity (Wave 1 uses one `--with-mattpocock` bundle per agreed list).