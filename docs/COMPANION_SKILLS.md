# Companion Skills（伴生技能）

> **核验日期**：2026-12-08  
> **来源（一手）**：本地 clone [`obra/superpowers`](https://github.com/obra/superpowers) `README.md`（各 harness 以 **plugin / marketplace** 为主安装面；SessionStart / hooks 随插件，非纯 `SKILL.md` 拷贝）；本地 clone [`mattpocock/skills`](https://github.com/mattpocock/skills) `README.md`（plugin 与 `npx skills` 双轨；`npx` 发现全仓 40 个 skill，须具名 `--skill` 才能避开 misc / in-progress）；本机实证 `npx skills@latest add https://github.com/obra/superpowers.git -l` → 15 skills，`npx skills@latest add mattpocock/skills -l` → 40 skills。

本页说明 **open-skills** 与外部伴生技能生态的 **混合策略**：用 `npx skills` 安装伴生包，**不 vendoring** 到本仓库 `skills/`；本仓保留工作流主机与纪律 skill，并在重叠处给出 **Prefer**（默认优先伴生侧，Superpowers 优先）指引。

**Wave 1 范围**：策略文档、Prefer 标注、安装脚本可选开关（`--with-superpowers` / `--with-mattpocock`）。**不**删除本仓 skill、**不**改动 `solve-workflow` / `opsx-*` / `jira-fix-*` / `goal-driven-*` 的 host 依赖图（`brainstorm-workflow` 维持既有对外部 `brainstorming` 的薄封装）。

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

整仓 `*` / 无过滤的交互全选会把 Matt 的 misc / in-progress 一并拉入。以下示例与本仓脚本允许列表对齐（可按需加 `-g`、`--agent <id>`、`--yes`）。

**Superpowers（14；排除 `using-superpowers`）**：

```bash
npx skills add https://github.com/obra/superpowers.git -g --yes \
  --skill brainstorming \
  --skill diagnosing-superpowers \
  --skill dispatching-parallel-agents \
  --skill executing-plans \
  --skill finishing-a-development-branch \
  --skill receiving-code-review \
  --skill requesting-code-review \
  --skill subagent-driven-development \
  --skill systematic-debugging \
  --skill test-driven-development \
  --skill using-git-worktrees \
  --skill verification-before-completion \
  --skill writing-plans \
  --skill writing-skills
```

**Matt Pocock（27；engineering + productivity）**：

```bash
npx skills add mattpocock/skills -g --yes \
  --skill ask-matt \
  --skill code-review \
  --skill codebase-design \
  --skill diagnosing-bugs \
  --skill domain-modeling \
  --skill grill-with-docs \
  --skill implement \
  --skill implement-spec \
  --skill improve-codebase-architecture \
  --skill pr \
  --skill prototype \
  --skill research \
  --skill retro \
  --skill setup-matt-pocock-skills \
  --skill tdd \
  --skill to-spec \
  --skill to-tickets \
  --skill triage \
  --skill wayfinder \
  --skill wizard \
  --skill grill-me \
  --skill grilling \
  --skill handoff \
  --skill teach \
  --skill to-questionnaire \
  --skill wait-what \
  --skill writing-for-agents
```

安装后在各自 agent 全局 skills 目录核对落盘。

### Marketplace / 插件（可选）

`npx skills` 是本仓跨平台默认路径。据 Superpowers 上游 `README.md`（核验日见文首），各 harness 的**官方主路径是 plugin / marketplace**；该路径可带上 SessionStart 与 hooks 等随插件分发的能力，而仅用 `npx skills` 安装 `SKILL.md` **不会**自动获得同一套插件引导。若你需要这些能力，可选用对应 Marketplace 插件，但 **不** 作为本仓库的必装面。本仓仍只分发 `SKILL.md`（见 [INSTALL.md](INSTALL.md)）。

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

### Strong（强烈 Prefer 伴生；尚未 thin-wrap）

（当前无 Prefer-only Strong 行；最后一行 `feature-branch-closeout` 已 Wired。）

### Wired（已接线薄封装 / 硬依赖）

| 本仓 | Prefer 伴生 |
|------|-------------|
| `brainstorm-workflow` | `brainstorming`（设计对话委托给伴生；主机负责门禁与 handoff 至 `solve-workflow`） |
| `test-first-discipline` | `test-driven-development`（硬依赖；缺则 abort；方法论委托伴生） |
| `completion-evidence-discipline` | `verification-before-completion`（硬依赖；缺则 abort；宣称完成前验证委托伴生） |
| `feature-branch-closeout` | `finishing-a-development-branch`（硬依赖；缺则 abort；收尾习惯委托伴生；受保护分支合入仍走 `merge-discipline`） |

### Complementary（互补重叠，路由时 Prefer 伴生习惯）

Complementary Prefer is **soft routing only**: it does **not** hard-depend on the companion (no frontmatter `dependencies` entry solely because of the Prefer row) and does **not** authorize a new thin-wrap. Strong MAY be empty while Complementary still dual-Prefers a companion that is also Wired under a different in-repo skill.

| 本仓 | Prefer 伴生 |
|------|-------------|
| `git-worktree-discipline` | `using-git-worktrees` |
| `analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit` | `systematic-debugging` |
| `runtime-verification-discipline` | `verification-before-completion` |
| `delivery-discipline` | `finishing-a-development-branch` |
| `solve-workflow` 计划/执行段 | `writing-plans`, `executing-plans`, `subagent-driven-development` |
| `clarifying-question-discipline` | `brainstorming` 的单问习惯 |
| `design-approval-gate` | `brainstorming` 的分段批准习惯 |

### Dual Prefer ownership

同一伴生可同时出现在 Wired 与 Complementary，但归属不同本仓 skill（Strong 可为空）。下列归属表不是 Prefer 路由表：左列是伴生名，不是本仓 skill。

| Companion | Wired owner | Complementary owner | Split |
|-----------|-------------|---------------------|-------|
| `finishing-a-development-branch` | `feature-branch-closeout`（硬依赖 / thin host） | `delivery-discipline` | Closeout owns green-or-Pending gate、四选项菜单、merge→`merge-discipline` overrides；delivery owns need-delivery gate 与 PR/MR open/update |
| `verification-before-completion` | `completion-evidence-discipline`（硬依赖 / thin host） | `runtime-verification-discipline` | Completion-evidence owns evidence-before-claims；runtime-verification owns WHERE/WHO/WHETHER environment execution and stays **orthogonal**（Complementary，不加硬依赖） |

### Matt secondary Prefer（次级；Superpowers 优先）

When **both** Superpowers and Matt cover a domain, agents Prefer Superpowers (Strong / Wired / Complementary above) first. Matt is **secondary** soft routing: use when the user names the Matt skill, or the Superpowers companion is absent while Matt is installed. This section is **not** a Strong / Wired / Complementary Prefer table — `npm run lint:prefer-companion` SoT remains those three tiers. Matt hard thin-wraps are deferred; do **not** vendor Matt under `skills/`.

| 本仓 | Matt 伴生 | 路由 |
|------|-----------|------|
| `test-first-discipline` | `tdd` | Superpowers `test-driven-development` stays **Wired**; Matt `tdd` is secondary (seams / tests guidance). No Matt thin-wrap. |
| `clarifying-question-discipline` | `grilling`, `grill-me` | Superpowers `brainstorming` Complementary one-question habit first; Matt grilling is multi-question frontier style — secondary. Do **not** Prefer-away this skill’s one-per-turn hard discipline. |
| `analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit` | `diagnosing-bugs` | Superpowers `systematic-debugging` Complementary first; Matt `diagnosing-bugs` secondary for feedback-loop diagnosis habits. |
| `pr-code-review` | `code-review` | **Do not Prefer-away** — see 不 Prefer 掉. Matt dual-axis habits are already absorbed; Matt `code-review` remains optional supplement only. |

Allowlist install stays **named `--skill` only** (no `*`); engineering + productivity lists above are unchanged.

### 不 Prefer 掉（本仓权威保留）

| 本仓 | 说明 |
|------|------|
| `pr-code-review` | 合并前审查权威仍在本仓；**不得** Prefer-away 到 Matt `code-review` 或 Superpowers `requesting-code-review` / `receiving-code-review`（伴生仅作补充） |

映射 skill 的 `SKILL.md` 已按上表增加 Prefer 标注（见各 skill 正文 `## Companion`）；以 skill 正文与本表为准。维护者改 Prefer 表或 Wired 依赖后运行 `npm run lint:prefer-companion`（CI 在相关路径变更时也会跑）。

---

## 软碰撞（仅路由提示，不重命名、不强制卸载）

以下名称或职责相近，**共存** 时靠 Prefer（含 Matt secondary Prefer）与用户意图分流，不在安装期硬拦截：

- **代码审查**：本仓 `pr-code-review`（权威，不 Prefer-away）、`code-design-review` vs Matt `code-review`、Superpowers `requesting-code-review` / `receiving-code-review` — 见 Matt secondary Prefer 与 不 Prefer 掉
- **TDD / 测试**：本仓 `test-first-discipline` vs Superpowers `test-driven-development`（Wired）vs Matt `tdd`（secondary）
- **调试**：本仓四条调试纪律/工具箱 vs Superpowers `systematic-debugging`（Complementary）vs Matt `diagnosing-bugs`（secondary）
- **澄清提问**：本仓 `clarifying-question-discipline` vs Superpowers `brainstorming` 一问一节 vs Matt `grilling` / `grill-me`（secondary；多问 frontier）
- **Git 收尾**：`feature-branch-closeout`（Wired）/ `delivery-discipline`（Complementary）vs `finishing-a-development-branch` — 共存合法；菜单与合入 overrides 归 closeout，need-delivery 与开 PR/MR 归 delivery（见上表 Dual Prefer ownership）
- **完成前验证**：`completion-evidence-discipline`（Wired）/ `runtime-verification-discipline`（Complementary）vs `verification-before-completion` — Complementary 不硬依赖；与 Wired 证据宿主正交

用户可说「用本仓 solve 全流程」「用 Superpowers 写计划」或点名 Matt skill（如「用 grilling」）以覆盖默认 Prefer。

---

## 相关文档

- [INSTALL.md](INSTALL.md) — 通用安装与排错
- [README.md](../README.md#install-path) — 快速安装
- OpenSpec 归档：`openspec/changes/archive/2026-12-04-companion-skills-wave1/`、`openspec/changes/archive/2026-12-06-thin-wrap-test-first-tdd/`、`openspec/changes/archive/2026-12-07-thin-wrap-completion-evidence/`、`openspec/changes/archive/2026-12-08-thin-wrap-feature-branch-closeout/`、`openspec/changes/archive/2026-12-10-prefer-companion-lint/`、`openspec/changes/archive/2026-12-10-companion-complementary-boundaries/`、`openspec/changes/archive/2026-12-10-matt-prefer-annotations/`
