## ADDED Requirements

### Requirement: Post-merge writeback field map SHALL include Target branch

`jira-fix-workflow` stage 10 MUST load `jira-status-writeback` and pass **Target branch** equal to the merged MR/PR base (from closeout, not a guessed trunk), with the existing host fields. Fix Version behavior is owned by `jira-status-writeback`; the host does not inline matching rules.

#### Scenario: Target branch comes from MR base

- **WHEN** stage 10 runs after a successful merge
- **THEN** the host passes Target branch equal to the MR/PR base and delegates Fix Version and transition SOP to `jira-status-writeback`

#### Scenario: Host does not invent trunk default

- **WHEN** the merged MR base is `release/2.4`
- **THEN** the host passes `release/2.4` as Target branch and does not substitute `main` or `master`

## MODIFIED Requirements

### Requirement: Jira fix workflow SHALL strong-depend on jira-wiki-markup for comments

`jira-fix-workflow` MUST list `jira-wiki-markup` in frontmatter `dependencies`. At startup prerequisite check, a missing `jira-wiki-markup` MUST abort the workflow (no silent degrade). Every Jira comment this host writes — including the post-merge writeback template rendered through `jira-status-writeback`, and direct comments (existence-check mismatch, industry-wide hard-problem gate, analysis handoff) — MUST be composed after loading `jira-wiki-markup`. Host `reference.md` MUST NOT keep a full copy of the repair-comment field-map skeleton; it MUST point at `jira-wiki-markup` and MAY keep a short shape reminder (`h3.` / `h4.` / `# *{scenario name}*`, `*Fix Version*`) that states Wiki `#` is a numbered list. Chat and local-artifact templates MAY remain GitHub Markdown.

#### Scenario: Missing jira-wiki-markup aborts jira-fix startup

- **WHEN** `jira-fix-workflow` loads and `jira-wiki-markup` is not available
- **THEN** the workflow prints a missing-dependency notice and aborts before stage 0 continues

#### Scenario: Writeback section is a thin pointer

- **WHEN** an agent reads the Jira writeback section in `jira-fix-workflow/reference.md`
- **THEN** the section points at `jira-wiki-markup`'s canonical skeleton (optional short shape reminder with the Wiki `#` list note and `*Fix Version*`) and does not paste a full field-map copy

#### Scenario: Direct gate comments use Wiki markup

- **WHEN** the host writes a Jira comment for an existence-check mismatch or an industry-wide hard-problem stop
- **THEN** the comment body is composed per `jira-wiki-markup`