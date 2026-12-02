# Design

## Context

See `proposal.md` for Why. Current writeback SOP is transition + Wiki comment; base branch is resolved only in `merge-discipline`. Delta specs under `specs/` define the Fix Version hard gate. This design covers how to land that behavior in skills without growing a second writeback SoT.

## Goals / Non-Goals

**Goals**

- Single SOP update in `jira-status-writeback` that agents can follow with MCP/CLI tools already used for Jira.
- Deterministic, grep-verifiable matching rules (exact → normalize → ask).
- Thin host changes: pass `Target branch`; do not restate matching/API.
- Keep `decidePostMerge` free of version inputs; writeback owns completeness beyond status-class.

**Non-Goals**

- Auto-creating Jira versions.
- Mapping from source branch, commit messages, or tags.
- Changing QA-owned statuses (验证通过 / 关闭).
- Shipping a mandatory new MCP server; prefer existing Atlassian MCP tools (`jira_get_project_versions`, `jira_update_issue`) with optional REST helper only if field writes need the same fidelity pattern as comments.

## Decisions

1. **Where the logic lives** — Extend `jira-status-writeback` SOP (insert Fix Version steps before transition).  
   *Alt:* new skill — deferred (YAGNI; no second caller).

2. **Matching** — Load project versions; consider `released=false` for auto-accept; normalize by stripping leading `v` / `release/` and casefold; unique unreleased hit → append; else structured ask (unreleased list + other existing name + skip). Released-only unique hit → ask, never silent write.

3. **Field write** — Prefer agent/MCP `jira_update_issue` with `fixVersions` append (read current, union, write). Optional bundled script only if primary channel proves unfaithful (not required for v1 if MCP is sufficient); comment fidelity script stays as-is.

4. **Ask-human** — Platform-agnostic structured single-select per `clarifying-question-discipline` intent (no hardcoding AskUserQuestion). Blocking within the writeback turn until answered or skip.

5. **Host Target branch** — Same resolution as merge-discipline Part C (`gh pr view --json baseRefName` / `glab … target_branch`). Missing value → treat as unresolved Fix Version (ask path), not invent trunk.

6. **lifecycleComplete** — Unchanged meaning (status-class). Writeback reports overall incomplete when Fix Version gate fails even if status was already `fixed`.

7. **Comment** — Skeleton line `*Fix Version*: {resolved | pending confirmation | write failed}`; still post when lifecycle `comment` true on unresolved/failed version paths (except `incomplete-not-assignee`).

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Project version names diverge from branch names | Normalized match + ask; no silent guess |
| MCP cannot list/update versions | Document required tools; optional REST helper in follow-up if needed |
| Hosts forget Target branch | Spec + skill field map required; missing → ask, block transition |
| Descriptive "two-step API" leftovers | Iron-law-9 grep after edits (`两步` / `two-step` / `two independent`) |
| Description >1024 on writeback | Keep frontmatter to trigger routing only; body carries SOP |

## Migration Plan

1. Land skill + OpenSpec deltas on feature branch; validate `--strict`.
2. Bump writeback / wiki-markup skill versions (patch/minor per semver of behavior).
3. Regenerate `docs/generated/skills-index.md` via pre-commit or `node scripts/gen-skill-docs.mjs`.
4. No runtime data migration; next post-merge writeback uses new SOP.
5. Rollback: revert skill commits; old two-step behavior returns (Fix Version again manual).

## Open Questions

None that block implementation; tool availability variance is handled by "available tooling + ask / incomplete" already in specs.
