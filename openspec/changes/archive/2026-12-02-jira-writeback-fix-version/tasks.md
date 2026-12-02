# Tasks

## 1. Spec / design polish

- [x] 1.1 Confirm delta specs still `openspec validate jira-writeback-fix-version --strict` after skip≠waive wording fix. Verify: validate exits 0.
- [x] 1.2 Note in writeback skill that requirement title may still say "two independent API calls" while body defines Fix Version prior call (optional rename later). Verify: one clarifying sentence in SKILL or design — no silent two-step-only SOP.

## 2. jira-status-writeback skill

- [x] 2.1 Rewrite SOP: assignee-path Fix Version resolve (Target branch → project versions match) → append `fixVersions` → lifecycle transition → comment; gate blocks transition on unresolved/failed; `incomplete-not-assignee` skips version+comment. Verify: SKILL.md matches delta scenarios.
- [x] 2.2 Extend host field map with Target branch + Fix Version result semantics; bump version. Verify: frontmatter version bumped; `npm run lint:skill-description` if description changes.
- [x] 2.3 Document tool intents (list project versions, update issue fixVersions) without platform tool hardcoding. Verify: no AskUserQuestion / MCP name as required.

## 3. jira-wiki-markup

- [x] 3.1 Add `*Fix Version*: {…}` to canonical skeleton in `reference.md`; thin note in SKILL repair-comment section; bump version. Verify: skeleton line present; description ≤1024 if touched.

## 4. Hosts

- [x] 4.1 `jira-fix-workflow`: pass Target branch (merge-discipline base resolution) into writeback field map; state writeback report (not bare `lifecycleComplete`) closes post-merge completeness. Verify: grep Target branch + thin pointer.
- [x] 4.2 `opsx-jira-fix-workflow`: same for 8.4 field table. Verify: table includes Target branch.
- [x] 4.3 `jira-status-lifecycle` SKILL: one line that `lifecycleComplete` is status-class only; Fix Version owned by writeback. Verify: no decide.mjs signature change unless tests require; `node --test` decide tests still pass.

## 5. Cross-cutting sync (iron law 9)

- [x] 5.1 Grep `两步|two-step|two independent|仅「已修复」` across `skills/` and `openspec/specs/` (and change deltas already applied at archive); update stale freezes. Verify: zero contradictory "two-step only" claims in active skills.
- [x] 5.2 Regenerate `docs/generated/skills-index.md` when SKILL frontmatter changes. Verify: `node scripts/gen-skill-docs.mjs` + diff reviewed.

## 6. Verification

- [x] 6.1 `openspec validate jira-writeback-fix-version --strict`
- [x] 6.2 `node --test skills/jira-status-lifecycle/scripts/decide.test.mjs`
- [x] 6.3 `npm run lint:skill-description` (or staged equivalent) for touched skills
- [x] 6.4 Behavior checklist vs delta scenarios (manual table in verify stage)

## Workflow follow-up

- Archive change into `openspec/specs/` via `openspec-archive-change` after verify
- Commit / PR via delivery-discipline when user requests