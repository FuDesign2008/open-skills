# Design

## Context

Both OPSX hosts currently pause manual mode on a generated OpenSpec change name. Grill locked auto-settle; Stage 1 problem confirmation (solve) and continue-fix disambiguation (jira) stay. Specs previously omitted this naming gate — this change adds the positive contract and rewrites skill prose.

## Goals / Non-Goals

**Goals:**

- Remove naming-only pauses from `opsx-solve-workflow` and `opsx-jira-fix-workflow`
- Keep Stage 1 problem-understanding confirmation before create on solve
- Keep jira naming rule and early draft creation aligned with auto for naming
- Keep collision / invalid-name handling via `openspec-new-change`

**Non-Goals:**

- Changing `workflow-mode-lifecycle` stage-exit semantics
- Removing continue-fix multi-match disambiguation
- Editing `openspec-new-change` itself
- Batch-updating ai-proxy / queue forecast prose unless a grep hit forces sync

## Decisions

1. **Settle + announce, never menu** — Stage 0 (solve) / Stage 1 (jira) set the settled name and state it once; no A/B/C naming options.
2. **Create timing stays host-specific** — solve: after Stage 1 confirmation (manual) or immediately (auto). jira: create draft when Stage 1 completes naming (manual matches auto for naming/create), so Stage 2 can write `design.md`.
3. **Reference template** — replace “Suggested change name” + name-tinged “Proceed with this change?” with settled-name announce + problem-understanding confirmation.
4. **Common mistakes** — rewrite the “create before confirmation” row so confirmation means Stage 1 problem gate, not name gate.
5. **Versions** — bump both skill patch/minor versions in frontmatter.

## Risks / Trade-offs

- Operators who used the name stop to rename lose that prompt; mitigation: supply the name in the trigger or a later message before create.
- jira manual users who wanted to review the name before any `openspec/changes/` write will see earlier directory creation; accepted per Grill (naming is not the gate).
