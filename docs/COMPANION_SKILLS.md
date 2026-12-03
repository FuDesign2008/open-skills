# Companion Skills（伴生技能）

本页说明 **open-skills** 与外部伴生技能生态的 **混合策略**：用 `npx skills` 安装伴生包，**不 vendoring** 到本仓库 `skills/`；本仓保留工作流主机与纪律 skill，并在重叠处给出 **Prefer**（默认优先伴生侧，Superpowers 优先）指引。

**Wave 1 范围**：策略文档、Prefer 标注契约、安装脚本可选开关（`--with-superpowers` / `--with-mattpocock`）。**不**删除本仓 skill、**不**改动 `solve-workflow` / `opsx-*` / `jira-fix-*` / `goal-driven-*` 的 host 依赖图（`brainstorm-workflow` 维持既有对外部 `brainstorming` 的薄封装）。

**明确排除**：**gstack** 及本页未列出的第三方伴生目录，不在本期伴生计划内。

---

## 授权来源

| 生态 | 来源（公开） | 默认安装 skill 数 |
|------|----------------|-------------------|
| Superpowers | `https://github.com/obra/superpowers.git` | 14（不含 `using-superpowers`） |
| Matt Pocock | `mattpocock/skills` | 27（工程 + 效率，不含 upstream 杂项/未完成） |

本仓库 **不得** 将上述仓库内容复制到 `skills/<name>/`。

---

## 安装

### 推荐：本仓安装脚本（含 open-skills + 可选伴生）

在仓库根目录：

```bash
# 仅本仓（与现行为一致）
node scripts/install-skills.mjs

# 本仓 + Superpowers 允许列表（14）
node scripts/install-skills.mjs --with-superpowers

# 本仓 + Matt Pocock 允许列表（27）
node scripts/install-skills.mjs --with-mattpocock

# 本仓 + 两者
node scripts/install-skills.mjs --with-superpowers --with-mattpocock
```

> **说明**：脚本在本仓 skills 安装成功后再装伴生包；伴生失败不会回滚本仓安装。伴生包不写入本仓 prune manifest。

### 手动：`npx skills`（须具名 `--skill`，勿用 `*`）

手动安装时按下方允许列表逐个传入 `--skill <name>`（可重复）。整仓 `*` 会把 Matt 的 misc / in-progress 一并拉入。安装后在各自 agent 全局 skills 目录核对落盘。

### Marketplace / 插件（可选）

`npx skills` 是跨平台默认路径。部分生态（例如 Superpowers 的 IDE 插件）提供 **Hooks** 等 `npx skills` 不具备的能力；若你需要 Hooks，可选用对应 Marketplace 插件，但 **不** 作为本仓库的必装面。本仓仍只分发 `SKILL.md`（见 [INSTALL.md](INSTALL.md)）。

---

## 允许列表（与安装脚本一致）

### Superpowers（14）

`brainstorming`, `diagnosing-superpowers`, `dispatching-parallel-agents`, `executing-plans`, `finishing-a-development-branch`, `receiving-code-review`, `requesting-code-review`, `subagent-driven-development`, `systematic-debugging`, `test-driven-development`, `using-git-worktrees`, `verification-before-completion`, `writing-plans`, `writing-skills`

**不包含**：`using-superpowers`（元技能，默认捆绑不安装）。

### Matt Pocock — engineering（20）

`ask-matt`, `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `grill-with-docs`, `implement`, `implement-spec`, `improve-codebase-architecture`, `pr`, `prototype`, `research`, `retro`, `setup-matt-pocock-skills`, `tdd`, `to-spec`, `to-tickets`, `triage`, `wayfinder`, `wizard`

### Matt Pocock — productivity（7）

`grill-me`, `grilling`, `handoff`, `teach`, `to-questionnaire`, `wait-what`, `writing-for-agents`

---

## Prefer 表（Superpowers 优先）

当 **本仓 skill 与伴生 skill 同时可用** 时，Agent 默认按下列关系选用伴生侧（除非用户点名本仓 skill 或场景仅本仓覆盖）。

### Strong（强烈 Prefer 伴生）

| 本仓 | Prefer 伴生 |
|------|-------------|
| `test-first-discipline` | `test-driven-development` |
| `completion-evidence-discipline` | `verification-before-completion` |
| `feature-branch-closeout` | `finishing-a-development-branch` |

### Wired（已接线薄封装）

| 本仓 | Prefer 伴生 |
|------|-------------|
| `brainstorm-workflow` | `brainstorming`（设计对话委托给伴生；主机负责门禁与 handoff 至 `solve-workflow`） |

### Complementary（互补重叠，路由时 Prefer 伴生习惯）

| 本仓 | Prefer 伴生 |
|------|-------------|
| `git-worktree-discipline` | `using-git-worktrees` |
| `analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit` | `systematic-debugging` |
| `runtime-verification-discipline` | `verification-before-completion` |
| `delivery-discipline` | `finishing-a-development-branch` |
| `solve-workflow` 计划/执行段 | `writing-plans`, `executing-plans`, `subagent-driven-development` |
| `clarifying-question-discipline` | `brainstorming` 的单问习惯 |
| `design-approval-gate` | `brainstorming` 的分段批准习惯 |

### 不 Prefer 掉（本仓权威保留）

| 本仓 | 说明 |
|------|------|
| `pr-code-review` | 合并前审查权威仍在本仓；伴生 `code-review` / `requesting-code-review` 仅作补充 |

Wave 1 起，映射 skill 的 `SKILL.md` 将逐步增加 **Prefer** 标注（与上表一致）；具体以各 skill 正文为准。

---

## 软碰撞（仅路由提示，不重命名、不强制卸载）

以下名称或职责相近，**共存** 时靠 Prefer 与用户意图分流，不在安装期硬拦截：

- **代码审查**：本仓 `pr-code-review`、`code-design-review` vs 伴生 `code-review`、`requesting-code-review`、`receiving-code-review`
- **TDD / 测试**：本仓 `test-first-discipline` vs Superpowers `test-driven-development` vs Matt `tdd`
- **调试**：本仓四条调试纪律/工具箱 vs `systematic-debugging`
- **澄清提问**：本仓 `clarifying-question-discipline` vs `brainstorming` 一问一节 vs Matt `grilling` / `grill-me`
- **Git 收尾**：`feature-branch-closeout` / `delivery-discipline` vs `finishing-a-development-branch`

用户可说「用本仓 solve 全流程」或「用 Superpowers 写计划」以覆盖默认 Prefer。

---

## 相关文档

- [INSTALL.md](INSTALL.md) — 通用安装与排错
- [README.md](../README.md#install-path) — 快速安装
- OpenSpec 变更：`openspec/changes/companion-skills-wave1/`