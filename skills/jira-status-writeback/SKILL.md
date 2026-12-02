---
name: jira-status-writeback
version: "1.5.0"
user-invocable: false
description: "Post-merge Jira writeback SOP: resolve standard fixVersions from host Target branch (hard gate), append fixVersions, transition only to「已修复」, then an independent Wiki-markup repair comment with read-back markup-fidelity verification and direct-REST fallback. Triggers — 「Jira 状态回写」「回写已修复」「合并后写 Jira」「jira writeback」「jira status writeback」. Do NOT use for reading issues, creating issues, or pre-merge comments. Loaded by Jira fix hosts after merge via frontmatter dependencies."
dependencies:
  - jira-status-lifecycle
  - jira-wiki-markup
  - jira-read
---

# Jira Status Writeback

> Internal shared skill. Single source of truth for **post-merge** Jira Fix Version, status update, and repair comment. Hosts declare it in `dependencies`, abort if missing, and pass a field map including **Target branch**; they keep writeback SOP detail here, not inline in the host. OpenSpec requirement titles may still say "two independent API calls"; the live SOP is Fix Version resolve and field write when applicable, then transition and comment as separate calls. Session or MCP auth follows the `jira-read` credential contract. The bundled REST fallback resolves credentials through that same contract and expects both skills under one skills root.
>
> **Prerequisite check**: `jira-status-lifecycle`, `jira-wiki-markup`, and `jira-read` must all be available; if any is missing, abort and print the standard install hint (`npx skills add FuDesign2008/open-skills -g --skill '*' --yes`).

## When to run

Only after the PR/MR has **successfully merged** into the target branch. Never at PR-create time.

## Writeback completeness

`lifecycleComplete` from `jira-status-lifecycle` covers the **status-class** obligation only. Post-merge writeback is complete only when this skill reports success for both status-class handling and the Fix Version hard gate (when the assignee path applies). Hosts MUST use the writeback outcome report, not bare `lifecycleComplete`, to close stage 10 / 8.4.

## SOP

### 1. Lifecycle decision (no transition yet)

- Call tooling that lists available issue transitions and record whether a transition to the `fixed` status exists.
- Load `jira-status-lifecycle` and run `decidePostMerge` with the session user, assignee, status class, and that boolean.
- When the decision's `notify` is true, tell the operator the status was left unchanged because the issue is not assigned to the session user.
- Do **not** transition to close / verified / QA-owned statuses.
- **`incomplete-not-assignee`**: stop the assignee path here — no Fix Version work, no transition, no repair comment. Keep the merge; leave the lifecycle incomplete.
- **`incomplete-identity`**: prefer no transition. You may still run Fix Version resolution when Target branch and project versions are available, but do not claim「已修复」or treat writeback as complete without the Fix Version gate. When `comment` is true, post the repair comment (Fix Version line may show pending confirmation).

### 2. Fix Version resolve (assignee path only)

Skip this block for `incomplete-not-assignee`.

Hosts MUST supply **Target branch** — the merged MR/PR **base** branch name (same resolution as `merge-discipline` Part C: query the merged PR/MR for its base ref). Never invent `main`, `master`, or other default trunk names. Missing Target branch → unresolved Fix Version → structured ask path below.

1. List project versions through available tooling (intent: `jira_get_project_versions` or equivalent REST).
2. Consider **unreleased** versions only for automatic matching.
3. Match Target branch: **exact name** first, then **normalized** match (strip leading `v` or `release/`, casefold).
4. **One** unreleased hit → select that version for append.
5. Zero unreleased hits, multiple normalized hits, or **released-only** matches → run a **structured single-select** ask (per clarifying-question discipline: present options, block until answered). Offer the unreleased version list, confirm an existing project version name (including released when that is the only match), and **skip / defer** (暂不设置). Never auto-create versions (`jira_create_version` and equivalent create-version calls are forbidden).
6. **Skip / defer** leaves Fix Version unresolved: no transition, lifecycle incomplete, merge kept. Skip is not a waive of the hard gate.
7. Record the Fix Version line for the comment skeleton: resolved version name, `pending confirmation`, or `write failed` (see step 4).

### 3. Append `fixVersions` (when resolved)

When step 2 yields a version to apply:

- Read current `fixVersions` on the issue.
- **Append** the resolved version; union with existing IDs/names. Do not wipe other versions unless the human explicitly chose replace.
- Update through available tooling (intent: `jira_update_issue` with `fixVersions` or equivalent REST).
- On field-write failure: do not call transition; leave lifecycle incomplete; keep merge; proceed to comment when `comment` is true with Fix Version line `write failed`.

### 4. Transition (no comment on the transition call)

- When the decision's `transition` is true **and** the Fix Version hard gate is satisfied (resolved and field write succeeded, or status-already-fixed path with gate satisfied per rules above), select the developer-owned status equivalent to「已修复」and call transition tooling **without** attaching the repair comment to that call. Pass boolean `true` to `applyTransitionResult` only when that call succeeded. Pass `false` for every other result.
- When Fix Version is unresolved or the field write failed, **do not** transition.
- When the outcome is `status-satisfied` (already `fixed`, assignee path), skip transition but still require Fix Version gate satisfaction before treating status-class plus Fix Version as met for writeback-complete.

### 5. Comment (independent call, verify markup fidelity)

- Post when the lifecycle decision's `comment` is true, including after `incomplete-identity` and `incomplete-transition`. Skip for `incomplete-not-assignee`.
- Load `jira-wiki-markup` and compose `body` from the host field map plus the Fix Version line from step 2 (canonical skeleton includes `*Fix Version*`).
- If any line of that repair `body` starts with `h1.` or `h2.`, rewrite those titles as numbered `# *name*` items so the comment stays at `h3.`/`h4.` plus lists.
- Post via your available comment tooling with the text in the `body` field. Never rely on the transition call's comment parameter for the repair record.
- **Verify fidelity before declaring done**: read back the stored `body` and compare — line-start headings (`h3.`/`h4.`), `*bold*`, `{{mono}}`, and `[label|url]` must survive verbatim. A 2xx response alone is not success.
- On fidelity failure, rewrite through the bundled REST fallback `scripts/update-comment-wiki.mjs` (credential chain identical to `jira-read`), then report from its PASS output.

### 6. Failure handling

- `incomplete-transition`: lifecycle incomplete; repair comment still posts when allowed; merge stays.
- `status-satisfied` without Fix Version gate: lifecycle status-class may be met, but writeback-complete stays false until Fix Version is handled.
- Comment API failure after successful transition and satisfied Fix Version gate: warn in the host report; merge stays; status obligation from transition stays met.
- Missing prerequisite at load: abort writeback; merge stays; host leaves lifecycle incomplete.

## Host field map

Hosts MUST supply concrete values for these semantic fields (omit only when truly N/A, and say so):

| Field | Meaning |
|-------|---------|
| **Target branch** | MR/PR **base** branch name after merge (from merge discipline resolution, not invented) |
| Fix branch | Source branch name |
| Commit | Merged tip SHA or primary fix commit |
| PR/MR URL | Merge request URL |
| Root cause | Short root-cause summary |
| Fix summary | What changed |
| Changed files | Key paths |
| Verification | Functional / boundary / regression notes (hosts may require ≥2 each) |
| Extra | Host-specific: analysis report path (`jira-fix-workflow`), OpenSpec change path (`opsx-jira-fix-workflow`), QA risks, etc. |
| Fix Version (line) | Set by this skill after resolve: version name, `pending confirmation`, or `write failed` — hosts do not invent this |

## Integration

- Declare `jira-status-writeback` in frontmatter `dependencies`.
- At writeback: load this skill, pass the field map including **Target branch**, follow the SOP.
- Keep in the host: when writeback runs in stage order (after merge; after archive when required), Target branch resolution pointer, and the semantic field map only.