# report-output-format Specification

## REMOVED Requirements

### Requirement: 产物消费者类别 SHALL 按注册表登记项求值

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 报告类产物 SHALL 以 Markdown 真源派生 HTML

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 派生 HTML SHALL 可重新生成且真源优先

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: machine 产物 MUST NOT 产出 HTML

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: dual 产物 SHALL 保持其真源格式

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: machine 契约产物 SHALL 保持 Markdown

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 既有 HTML 契约的记录 SHALL 维持原状

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 终端与对话级结论 SHALL NOT 进入 HTML 契约

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 报告类 HTML MUST 由共享渲染器生成

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 渲染器 SHALL 将 Mermaid flowchart 预渲染为内联 SVG

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 渲染器通用行为 SHALL 遵循本节

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 派生 HTML SHALL 内联全部图形

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 宿主 SHALL 抑制派生 HTML 进入变更集合

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 宿主 SHALL 把 HTML 路径告知读者

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 产物注册表 SHALL 覆盖全库且字段可核验

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 宿主 SHALL 声明对纪律 skill 的强依赖

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

### Requirement: 新增接入项 SHALL 落在 docs/reports 下

**Reason**: Markdown 与 HTML 解耦：报告类产物只交付 Markdown，不再派生 HTML，也不再维护共享渲染器、产物注册表与消费者类别求值。
**Migration**: 报告类产物按「报告类产物 SHALL 以 Markdown 为唯一交付格式」执行；HTML 型产物按「HTML 型产物 SHALL 直接写 HTML」执行；旧注册表与渲染器随 `report-output-discipline` skill 一并删除。

## ADDED Requirements

### Requirement: 报告类产物 SHALL 以 Markdown 为唯一交付格式

报告类产物（技术评审文档、人工测试指南、发布报告、诊断报告、竞品调研报告族、演化复盘台账）MUST 只交付 Markdown 文件；Markdown MUST 是唯一编辑入口。宿主 MUST NOT 为它生成同名 `.html` 文件，MUST NOT 要求读者阅读 `.html` 页面。人经系统默认浏览器配合 Markdown 查看器扩展阅读 Markdown，打开通道见 `system-browser-open-discipline`。

#### Scenario: 报告落盘只有 Markdown

- **WHEN** 任一报告宿主完成一次报告写入
- **THEN** 目标目录只新增或更新该 Markdown 文件
- **AND** 同目录不出现同名 `.html` 文件

#### Scenario: 报告更新直接改 Markdown

- **WHEN** 报告需要更新
- **THEN** 编辑该 Markdown 文件即可，不需要重新生成任何转换产物

### Requirement: 机器与结构化契约产物 SHALL 保持其真源格式

有程序或 agent 消费者的结构化产物 MUST 保持其真源格式（Markdown 或 JSON），MUST NOT 被要求生成 HTML。

#### Scenario: 状态与契约文件保持原格式

- **WHEN** 工作流写入被下一阶段或门禁脚本消费的 Markdown / JSON 文件
- **THEN** 该文件保持其 Markdown / JSON 形式
- **AND** 不生成同名 HTML 文件

### Requirement: HTML 型产物 SHALL 直接写 HTML

自身契约即为 HTML 的产物（如 `explain-clearly` 的概念解释页、`html-explain` 的 MR/diff 说明页）MUST 直接写 HTML 页面；其页面契约由所属能力定义。本能力 MUST NOT 要求这类产物另建 Markdown 真源。

#### Scenario: 概念解释页直接写出 HTML

- **WHEN** `explain-clearly` 产出一个概念解释页
- **THEN** 该页面按自身契约直接写出 HTML
- **AND** 不要求存在同名 Markdown 真源

### Requirement: 对话级结论 SHALL NOT 强制落盘

仅在对话中呈现的阶段结论、验证结论、审查结论 MUST NOT 被要求生成 Markdown 或 HTML 文件。

#### Scenario: 阶段结论留在对话

- **WHEN** 工作流在对话中输出某一阶段的结论
- **THEN** 不生成任何报告文件

### Requirement: 本能力 SHALL NOT 依赖共享渲染器或产物注册表

全库 MUST NOT 提供共享的报告渲染器、Mermaid 预渲染器或产物注册表；任何 skill MUST NOT 声明对 `report-output-discipline` 的依赖。

#### Scenario: 共享渲染器与注册表保持移除

- **WHEN** 检查 `skills/` 目录
- **THEN** 不存在 `report-output-discipline` skill 或 `render-core.mjs`
- **AND** 没有任何 skill 引用 `report-output-discipline`、`render-core` 或 `render-mermaid`
