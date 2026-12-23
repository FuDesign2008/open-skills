## MODIFIED Requirements

### Requirement: 工作流调用的 skill SHALL 声明为强依赖

工作流在任一阶段中按指令调用的 skill（含 `test-suite-ensure`、`node-version-discipline`），MUST 声明在其 frontmatter `dependencies` 中作为唯一机器可读依赖源，由安装器（`scripts/install-skills.mjs`）在安装期自动补齐并校验完整性；试点瘦身后的宿主工作流（如 `solve-workflow`）MUST NOT 在 `SKILL.md` 正文重复承载运行时 `Prerequisite Skill Check` 样板。

#### Scenario: 阶段 6 调用 test-suite-ensure 的工作流缺失该 skill 时中止

- **WHEN** 某工作流在测试步骤委托 `test-suite-ensure`，而运行环境未安装它
- **THEN** 该工作流前置检查不通过，启动即中止并提示安装，不做静默降级

#### Scenario: 工作流不再调用 env-capability-discovery

- **WHEN** 工作流已移除可选环境能力探索
- **THEN** 其 `dependencies` MUST NOT list `env-capability-discovery`，且正文 MUST NOT instruct loading that skill

#### Scenario: 安装单个工作流 skill 时自动解析传递依赖

- **WHEN** 用户运行 `node scripts/install-skills.mjs --skill solve-workflow`
- **THEN** 安装器解析 `solve-workflow` frontmatter `dependencies` 及其传递闭包，自动将所有仓内强依赖一并安装并在安装后校验落盘完整

#### Scenario: 瘦身后的 solve-workflow 不再在正文重复前置检查样板

- **WHEN** 读取 `skills/solve-workflow/SKILL.md`
- **THEN** frontmatter 保留完整 `dependencies:` 清单，正文无 `Prerequisite Skill Check` 区块

## ADDED Requirements

### Requirement: 技能索引生成器 SHALL 兼容展示 disable-model-invocation

`scripts/gen-skill-docs.mjs` MUST 解析每个 skill frontmatter 的 `disable-model-invocation` 字段，并在 `docs/generated/skills-index.md` 中输出「模型自动触发」列（`disable-model-invocation: true` 显示「否」，其余显示「是」）。

#### Scenario: 索引包含模型自动触发状态列

- **WHEN** 运行 `node scripts/gen-skill-docs.mjs`
- **THEN** `docs/generated/skills-index.md` 表格包含「模型自动触发」列并与各 skill frontmatter 一致
