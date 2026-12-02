## ADDED Requirements

### Requirement: Stage 8.4 writeback field map SHALL include Target branch

`opsx-jira-fix-workflow` stage 8.4 MUST load `jira-status-writeback` after merge and pass **Target branch** equal to the merged MR/PR base plus the existing 8.4 host fields. Fix Version SOP stays in `jira-status-writeback`; the host MUST NOT inline Fix Version gate or two-step-only API prose.

#### Scenario: Stage 8.4 passes MR base as Target branch

- **WHEN** step 8.4 runs after merge on an opsx Jira fix
- **THEN** the host supplies Target branch from the MR/PR base and loads `jira-status-writeback` for the full SOP

#### Scenario: Thin 8.4 body

- **WHEN** an agent reads stage 8.4 writeback in `opsx-jira-fix-workflow`
- **THEN** it finds the field map table including Target branch and a one-line pointer to `jira-status-writeback`, not a frozen two-call-only procedure

## MODIFIED Requirements

### Requirement: OPSX Jira fix workflow SHALL strong-depend on jira-wiki-markup for comments

`opsx-jira-fix-workflow` MUST list `jira-wiki-markup` in frontmatter `dependencies`. At startup prerequisite check, a missing `jira-wiki-markup` MUST abort (no silent degrade). Comments this host writes or maps into `jira-status-writeback` (including the stage 8.4 field list rendered as a comment body, with Fix Version line content supplied by writeback resolution) MUST be composed after loading `jira-wiki-markup`. Direct comments (existence mismatch after user confirmation, and any other `jira_add_comment` from this host) MUST use the same skill. Host `reference.md` MUST NOT keep Markdown-shaped comment examples for Jira bodies.

#### Scenario: Missing jira-wiki-markup aborts opsx-jira-fix startup

- **WHEN** `opsx-jira-fix-workflow` loads and `jira-wiki-markup` is not available
- **THEN** the workflow prints a missing-dependency notice and aborts before orchestration continues

#### Scenario: Stage 8.4 comment body is Wiki markup

- **WHEN** post-merge writeback composes the comment from this host's field map
- **THEN** the resulting `body` follows `jira-wiki-markup` (Wiki notation), not Markdown