# goal-run Specification

## REMOVED Requirements

### Requirement: goal-run SHALL write one review HTML when standalone

**Reason**: Markdown 与 HTML 解耦；独立长跑不再写 review JSON 或生成 review 页面。
**Migration**: 完成报告保留问题、原因、已完成的修复；不再要求生成任何 `.html` 页面或 JSON 输入。

### Requirement: goal-run SHALL write one evidence HTML when standalone

**Reason**: Markdown 与 HTML 解耦；独立长跑不再写 evidence JSON 或生成证据页。
**Migration**: 完成报告保留验证证据与截图检查；不再要求生成 `.html` 页面或 JSON 输入。

### Requirement: Standalone human-view of review or evidence HTML SHALL follow system-browser-open-discipline

**Reason**: 独立的 review/evidence HTML 页面已移除，没有可打开的页面。
**Migration**: 显式 `.md` / `.html` 查看请求仍由 `system-browser-open-discipline` 管辖。

## RENAMED Requirements

- FROM: `### Requirement: goal-run queue child SHALL supply explanation facts and an evidence list and not write HTML`
- TO: `### Requirement: goal-run queue child SHALL supply explanation facts and an evidence list`

## MODIFIED Requirements

### Requirement: goal-run queue child SHALL supply explanation facts and an evidence list

When this invocation is a queue child, the completion report MUST include the problem, the cause, the completed fix, and an evidence list. Each evidence item MUST be either an opened-UI check citing a png, jpg, jpeg, or webp path, or a non-UI check citing the command and a short output summary. A missing or empty image MUST be listed as pending with the capture still required, and the report MUST NOT invent an image. Before an opened-UI image supports the check, the agent MUST look at the saved image in this turn. A blank frame, a solid black frame, or an image with no readable interface MUST stay pending and MUST state that the capture is still required. A readable interface that is not the screen this check was supposed to open MUST stay pending and MUST state the expected screen and what the image shows. If the image was not inspected, the item MUST stay pending and MUST state that the image was not inspected. The file MUST be kept. None of those results are the expected capture.

#### Scenario: Queue child reports the three facts

- **WHEN** goal-driven-workflow finishes as a queue child
- **THEN** the completion report includes the problem, the cause, the completed fix, and the evidence list

### Requirement: goal-driven-workflow SHALL strong-depend on system-browser-open-discipline

`goal-driven-workflow` MUST declare `system-browser-open-discipline` in frontmatter `dependencies`, verify it at the prerequisite skill check (abort with install guidance when missing), and thin-reference it at human-view open steps for Markdown and HTML. The host MUST NOT paste the discipline's Iron Law into the workflow body.

#### Scenario: Missing dependency aborts workflow startup

- **WHEN** `system-browser-open-discipline` is absent from available skills at workflow startup
- **THEN** the workflow aborts with install guidance and does not silently omit browser-open discipline
