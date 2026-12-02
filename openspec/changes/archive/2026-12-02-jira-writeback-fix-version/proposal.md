# Proposal

## Why

Post-merge Jira writeback today only transitions to「已修复」and posts a Wiki repair comment. It never sets standard `fixVersions`, so QA often sees a "fixed" bug with no fix version. The MR/PR target branch is already a reliable, queryable signal (`merge-discipline` resolves it) but is not passed into writeback.

## What Changes

- Extend `jira-status-writeback` so Fix Version (`fixVersions`) is a **hard gate** before transitioning to「已修复」(and before treating `status-satisfied` as fully met).
- Hosts MUST supply **Target branch** (MR/PR base); writeback matches it against the project's **unreleased** versions with deterministic rules (exact → normalized); unique hit → append; otherwise structured ask-human; never auto-create versions.
- API order when version is resolved: update `fixVersions` (append) → transition (no comment) → independent repair comment.
- Repair-comment skeleton gains a `*Fix Version*` line (resolved / pending confirmation / write failed).
- Non-assignee path unchanged: no transition, no comment, no version write.
- Unresolved version / field-write failure: keep merge; no「已修复」transition; lifecycle incomplete; comment still posts when lifecycle allows comment, noting Fix Version status.
- **BREAKING** (behavior contract): writeback is no longer "two API calls only"; callers must pass Target branch; auto「已修复」without Fix Version is forbidden when the assignee path applies.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `jira-status-writeback`: Fix Version gate, Target branch input, field write + transition + comment sequence, failure/incomplete semantics.
- `jira-wiki-markup`: canonical repair-comment skeleton includes Fix Version.
- `workflow-contract-sync`: post-merge writeback wording no longer freezes "two-step API only"; includes Fix Version obligation.
- `jira-fix-workflow`: host field map / writeback pointer includes Target branch (and Fix Version result via writeback).
- `opsx-jira-fix-workflow`: same for stage 8.4 field list.
- `jira-status-lifecycle`: clarify that `lifecycleComplete` remains the **status-class** obligation; Fix Version completeness is owned by writeback (no decide-matrix version inputs).

## Impact

- Skills: `jira-status-writeback` (+ optional helper script for `fixVersions` if MCP field write is unfaithful), `jira-wiki-markup/reference.md`, `jira-fix-workflow`, `opsx-jira-fix-workflow`; thin pointers in host `reference.md` as needed.
- OpenSpec: delta specs for the six capabilities above; iron-law-9 sync of descriptive "two-step API" references.
- Runtime: agents need `jira_get_project_versions` (or equivalent) + `jira_update_issue` (or REST) in addition to existing transition/comment tools; credentials remain the `jira-read` / session contract.
- Tests: extend lifecycle only if status semantics change (expected: none); add/adjust writeback-oriented docs or script tests if a fixVersions helper ships.
