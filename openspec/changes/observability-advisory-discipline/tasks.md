## 1. OpenSpec change

- [x] 1.1 Add `.openspec.yaml`, `proposal.md`, `design.md`
- [x] 1.2 Add `specs/observability-advisory-discipline/spec.md` (ADDED Requirements + scenarios)
- [x] 1.3 Add `specs/workflow-contract-sync/spec.md` (four-host call points and dependency)
- [x] 1.4 Add `specs/report-output-format/spec.md` (`.omc` runtime-state excluded class)
- [x] 1.5 Keep tasks checklist aligned with implementation steps

## 2. Skill package

- [x] 2.1 Add `skills/observability-advisory-discipline/SKILL.md` (English body, user-invocable, Chinese and English triggers, three-state preference, provider gate, C1–C4, unattended no-ask, failure semantics)
- [x] 2.2 Add `skills/observability-advisory-discipline/evals/evals.json` (positive, negative, and configuration-state cases)

## 3. Host wiring

- [x] 3.1 Add `observability-advisory-discipline` to frontmatter `dependencies` of `solve-workflow`, `opsx-solve-workflow`, `jira-fix-workflow`, and `opsx-jira-fix-workflow`
- [x] 3.2 Add the `stage=plan` hook after plan production and before the mode-exit decision
- [x] 3.3 Add the `stage=pre-delivery` hook after verification and before `delivery-discipline`
- [x] 3.4 Require a post-release verification spec for Jira repair scenarios and write the checklist back before delivery
- [x] 3.5 Keep hooks thin: one-line pointer and at most a one-line provider-gate summary; no resolution steps, three-state branches, C3 table, or failure semantics copied into hosts
- [x] 3.6 Update the `skills/solve-workflow/reference.md` missing-notice dependency enumeration (the only host with such an enumeration) to include the new dependency

## 4. Registry and docs

- [x] 4.1 Add the skill to the `report-output-discipline` coverage whitelist with a recorded reason
- [x] 4.2 Document `.omc` runtime state as an excluded class
- [x] 4.3 Refresh evidence anchors affected by the host line shifts
- [x] 4.4 Add the AGENTS.md skill-table row and regenerate `docs/generated/skills-index.md`
- [x] 4.5 Record the archive-time obligation to merge the `.omc` requirement into the existing report-output-format exception list

## 5. Verification

- [x] 5.1 Run `openspec validate observability-advisory-discipline --strict` when the CLI is available
- [x] 5.2 Run `npm test` (`node --test`)
- [x] 5.3 Run `npm run lint:deid`; note that the script does not scan `openspec/`, so also grep this change directory manually for internal identifiers
- [x] 5.4 Run `npm run lint:skill-description` on the new skill description
