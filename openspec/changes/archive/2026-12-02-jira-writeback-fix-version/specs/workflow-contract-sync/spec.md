## MODIFIED Requirements

### Requirement: Jira 状态回写 SHALL 在 PR/MR 合并完成后执行

`solve` 家族 Jira 工作流（`jira-fix-workflow` / `opsx-jira-fix-workflow`）的「已修复」回写 MUST 在 PR/MR 合并完成后执行，而非 PR/MR 创建时。PR 创建后可能被拒绝、需要修改或 Code Review 不通过；提前回写「已修复」会误导 QA。分析前的「解决中」认领 MUST 在读完工单之后、第一段分析之前执行，并委托 `jira-status-lifecycle`。合并后的执行 MUST 委托 `jira-status-writeback`（生命周期 status 类决定、标准 `fixVersions` 硬门禁与字段写入、独立 transition 与 repair comment；assignee 路径上禁止在无 Fix Version 门禁满足时自动「已修复」）；宿主 MUST 传入 **Target branch**（MR/PR base），且 MUST NOT 在正文中冻结「仅两步 API」或完整决定表复述，仅保留加载指针与宿主字段映射（含 Target branch）。

#### Scenario: PR 创建时不同写 Jira

- **WHEN** 工作流执行到 PR/MR 创建步骤
- **THEN** 工作流只执行 commit + push + 创建 PR/MR，不执行 Jira 状态回写

#### Scenario: PR/MR 合并完成后回写 Jira

- **WHEN** PR/MR 已成功合并到目标分支
- **THEN** 工作流加载 `jira-status-writeback`，由其按 `jira-status-lifecycle` 决定并在 assignee 路径上满足 Fix Version 门禁后流转到「已修复」（当决定要求流转时），且在决定要求写评论时独立调用 `jira_add_comment`

#### Scenario: Host does not restate the two-step API

- **WHEN** an agent opens the post-merge section of `jira-fix-workflow` or `opsx-jira-fix-workflow`
- **THEN** the section points at `jira-status-writeback` for Fix Version gate, field write, transition, and comment rules and does not paste a frozen two-step-only procedure

### Requirement: Jira comment bodies SHALL be Wiki markup via jira-wiki-markup

`solve` 家族 Jira 工作流（`jira-fix-workflow` / `opsx-jira-fix-workflow`）以及它们委托的 `jira-status-writeback`，在调用 `jira_add_comment` 时 MUST 将 `body` 写成 Jira Wiki markup，且 MUST 通过加载强依赖 skill `jira-wiki-markup` 获得语法（含 canonical skeleton 的 `*Fix Version*` 行），而不是使用 GitHub Markdown 模板。本要求不改变「合并完成后才回写已修复」；assignee 路径上 Fix Version 门禁与字段写入由 `jira-status-writeback` 拥有；transition 与 comment 仍为独立 API，Fix Version 写入为额外前置步骤（已解析时）。分析前认领「解决中」由 `jira-status-lifecycle` 另行规定。

#### Scenario: Writeback body is not Markdown

- **WHEN** post-merge writeback sends the repair comment
- **THEN** `body` uses Jira Wiki notation from `jira-wiki-markup` rather than Markdown `**` / `###` / fenced code

#### Scenario: Hosts do not copy the notation tables

- **WHEN** an agent opens the comment or writeback section of either Jira fix host
- **THEN** full Wiki notation tables are not pasted in the host; the host loads `jira-wiki-markup` (writeback loads it for the repair comment)