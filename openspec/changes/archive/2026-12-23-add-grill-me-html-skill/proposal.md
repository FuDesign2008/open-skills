## Why

用户在用 `grilling` 访谈时，常因纯文本问题抽象而看不懂；同时 UI 问题用纯文字沟通成本高。现有 `explain-clearly`（概念讲解）、`html-explain`（MR/diff 说明）都不覆盖「grilling 轮次的 HTML 深入解释」，也没有把 UI 问题表达成 HTML 的通用入口。

需要一个 HTML 优先的 grilling 宿主：沿用 `grilling` 的设计树访谈协议，每轮总是生成一页静态 HTML（本轮全部 frontier 问题 + 选项对比/图示 + 推荐答案 + 设计树上下文），并在 grilling 会话中按需对单个问题生成 HTML 深入解释；同时提供一个通用的 UI 问题 HTML 表达分支。

## What Changes

- 新增 `grill-me-html`：`user-invocable: true` 的薄宿主，硬依赖 `grilling`、`system-browser-open-discipline`、`explain-clearly`、`html-explain`；缺任一依赖即中止并给出安装指引。
- 访谈流程：遵循 `grilling` 的设计树、轮次与 frontier；每轮总是生成一页静态 HTML（不靠模型判断用户是否看懂），聊天只保留简版轮次 + 推荐答案一行 + HTML 路径；不默认接管普通 grilling。
- 页面契约：静态 HTML（无脚本、无交互控件）；含本轮全部问题（问题重述、为何重要、选项对比表、适用时的因果/流程图、推荐答案与影响）与设计树上下文（已定决策摘要、本问题位置、选择不同答案解锁哪些下游问题）；使用 OS 明暗主题 token。
- 按需单题解释：用户在 grilling 会话中说「看不懂 Q2」「用 HTML 解释这个问题」时，生成聚焦该问题的静态 HTML 页并返回路径。
- UI 问题分支：通用的 UI 问题 HTML 表达页（现象与原始截图 → 组件/代码位置 → 复现路径与环境 → 量测/截图证据 → 根因分析 → 方案对比与推荐 → 待确认问题）；有真机证据就用，没有则静态分析并明确标注「未真机复现」缺口；不绑定任何平台专属修复/验收门禁。
- 输出落盘：工作区根 `.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html`，每次新建文件，不改 `.gitignore`，经 `system-browser-open-discipline` 用系统浏览器打开。
- 配套：`reference.md`、`assets/round-shell.html`、`evals/evals.json`、`scripts/grill-me-html-contract.test.mjs`、`AGENTS.md` 表行、`docs/COMPANION_SKILLS.md` Wired 行、`docs/generated/skills-index.md` 重生成。

## Capabilities

### New Capabilities

- `grill-me-html`: HTML-first grilling host with always-on per-round static HTML pages, on-demand single-question HTML deep explanation, and a generic UI-issue HTML expression branch.

### Modified Capabilities

- 无。

## Impact

- **Skill**：`skills/grill-me-html/SKILL.md`、`skills/grill-me-html/reference.md`、`skills/grill-me-html/assets/round-shell.html`、`skills/grill-me-html/evals/evals.json`
- **测试**：`scripts/grill-me-html-contract.test.mjs`
- **文档**：`AGENTS.md` 技能表行、`docs/COMPANION_SKILLS.md` Wired 行、`docs/generated/skills-index.md`（由 `node scripts/gen-skill-docs.mjs` 生成）
- **OpenSpec**：本 change → 归档后并入 `openspec/specs/grill-me-html/`
