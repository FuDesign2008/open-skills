# Companion Program Backlog — 合入推进交接（给人审完后的下一 Agent）

> **Audience:** 推进合入的执行 Agent（可跑 `merge-discipline`；**受保护分支 merge 仍须人在场授权**）  
> **写稿日:** 2026-12-12  
> **主仓 baseline（写稿时）:** `origin/main` 已前进至约 **v3.54.1**（`3cd5672`）——实现 PR 可能 **BEHIND**，合入前必须按 `merge-discipline` 预检/rebase  
> **本文件不是** 重新实现四卡；**不是** 自动 `gh pr merge` 的空白支票。

---

## 0. 你要做什么 / 不做什么

**做：**

1. 读本文件 + 下列上游文档（路径以本机/PR 为准）。  
2. 按 §3 **严格顺序**推进：人看一档 → 你对该档跑 merge-discipline 预检 → **等人明确说「合这一张」** 再执行 tip-pin merge。  
3. 每张合完：ancestor/内容核验、主检出 ff、记录进度；再提示人看下一张。  
4. 四张实现卡 + 可选 #378 全部合完后：按 §6 写回队列 Verification（仅在人确认 verifier 建议后）。

**不做：**

- 不擅自连合多张（除非人一句授权「按顺序全合」且你仍逐张 tip-check）。  
- 不重新实现 smoke / lint / Complementary / Matt。  
- 不把 `Verification` 写成 `verified`（除非人明确授权代记）。  
- 不 force-push `main`；不扩 F4（gstack、vendor、host 依赖改名、Complementary thin-wrap）。

---

## 1. 上游文档与队列（只读上下文）

| 文档 | 位置 |
|------|------|
| 冻结计划 | `docs/plans/companion-program-backlog-handoff.md`（PR [#378](https://github.com/FuDesign2008/open-skills/pull/378)，可能仍 OPEN） |
| 执行进展 | `docs/plans/companion-program-backlog-execution-progress.md`（若未合入：worktree `.worktrees/companion-backlog-execution-progress/docs/plans/…` 或队列镜像 `agent-review-handoff.md`） |
| 验收入口 | `.goal-driven/queues/q-20261210-175642/runs/20261210-1757/verification.md` |
| Triage / proxy | `.goal-driven/queues/q-20261210-175642/triage-20261210-175642.md` |

**审查结论（2026-12-10 verifier，planner 会话）：**

- Overall: **pass-with-nits**  
- 四卡内容 DoD：建议 **verified**  
- Proxy：**P1–P3、P5 accept**；**P4 nit**（Waits-on 在 `done`+MR 后放行，偏离 `goal-driven-queue`「目标须 Verification: verified」严格读法）——合入不阻塞；人可书面接受本批例外  
- Forbidden：clean（未 merge、无 vendor、未自填 Verification）

---

## 2. PR 清单（写稿时状态；执行前请 `gh pr view` 刷新）

| 顺序 | PR | 标题摘要 | 执行时 tip（历史） | 堆叠 |
|------|-----|----------|-------------------|------|
| 0（可选） | [#378](https://github.com/FuDesign2008/open-skills/pull/378) | 冻结 handoff 计划文档 | `dc6e640` | 独立 |
| **1** | [#380](https://github.com/FuDesign2008/open-skills/pull/380) | Wave1 4.2 双 flag 烟雾 | `25af618` | **独立** |
| **2** | [#379](https://github.com/FuDesign2008/open-skills/pull/379) | Prefer-lint + CI | `a4c6107` | Prefer 栈底座 |
| **3** | [#381](https://github.com/FuDesign2008/open-skills/pull/381) | Complementary Dual Prefer 边界 | `aed5c37` | **含 #379** |
| **4** | [#382](https://github.com/FuDesign2008/open-skills/pull/382) | Matt secondary Prefer | `d229d49` | **含 #379+#381** |

> tip SHA 以合入前 `gh pr view <n> --json headRefOid` 为准；rebase 后会变。

---

## 3. 强制合入顺序（人逐个看 → 你逐个合）

```
#380 → #379 → #381 → #382
（可选先或穿插 #378）
```

**捷径（须人显式同意）：** 跳过单独合 #379，直接合 **#381**（带上 lint），再合 **#382**；**#380 仍建议单独先合。**

### 每张 PR 的标准循环

1. **人**打开该 PR 审阅（Agent：`open <pr-url>` 可用系统浏览器）。  
2. **人**说「准备 merge #N」或「合这一张」。  
3. **你**加载 `merge-discipline`：preflight（archive / BEHIND / CONFLICTS / coverage-gate:never / pr-review-gate:non-code-light / squash）→ **Merge decision sheet** → 等人答或「采用推荐」。  
4. 执行 A→B→R→C→D；**tip-pin** merge（`--match-head-commit`）；按 sheet 决定 squash/delete。  
5. 合入后：  
   - merge commit：`merge-base --is-ancestor <T_trace> origin/main`  
   - **squash：** tip SHA 不会是祖先 → 改核 **内容/路径** 已在 main  
6. `git fetch` + 主检出 `checkout main && pull --ff-only`。  
7. 简短汇报 → 提示人看 **下一张**。

### 仓库偏好（AGENTS.md）

- `coverage-gate: never`  
- `pr-review-gate: non-code-light`（docs/skills/openspec → light）  
- `worktree-gate: always`（若你要改文档/脚本推进，先开 worktree；纯 merge 指令可在已有隔离区或主检出只读预检）

### 堆叠风险（必读）

- 合完 **#379** 再合 **#381** 时：GitHub 上 #381 的「已含 #379」commits 可能显示为已合入；确认 **Files changed** 只剩 Complementary 增量。  
- 合完 **#381** 再合 **#382**：同理只剩 Matt 增量。  
- 若人选择「只合 #381 跳过 #379」：合完后 **关闭或注明 superseded** #379，避免重复合。  
- main 已动到 v3.54.x：每张合入前 **BEHIND 很可能 >0** → sheet 必含 Rebase；冲突预检后再推 tip。

---

## 4. 各卡合入后快速 DoD（抽查即可）

### #380 smoke
- main 上有 `docs/companion-install-smoke-4.2.md`  
- `openspec/changes/archive/2026-12-04-companion-skills-wave1/tasks.md` 中 **4.2 `[x]`**

### #379 prefer-lint
- `scripts/lint-prefer-companion.mjs` + `npm run lint:prefer-companion`  
- `.github/workflows/prefer-companion-verify.yml`  
- 归档 `openspec/changes/archive/2026-12-10-prefer-companion-lint/`

### #381 complementary
- `docs/COMPANION_SKILLS.md` Dual Prefer ownership；Complementary ≠ hard-dep  
- `delivery-discipline` / `runtime-verification-discipline` **无** companion 硬依赖  
- 归档 `…-companion-complementary-boundaries/`

### #382 matt
- Matt secondary Prefer 表；`pr-code-review` **不 Prefer-away**  
- 无 `skills/<matt-name>/` vendor  
- 归档 `…-matt-prefer-annotations/`

---

## 5. 合入全部完成后（队列收尾）

仅在人确认审查建议（四卡 verified + P4 例外）后：

1. 更新 `.goal-driven/queues/q-20261210-175642/runs/20261210-1757/verification.md` 各卡 Verdict。  
2. 同步各卡 Acceptance Summary + `progress.md` Verification 列。  
3. 可选：清理 `.worktrees/smoke-companion-install-4.2` 等已合分支 worktree（`feature-branch-closeout` / 人工）。  
4. 向人汇报：版本 bump（CI release）、是否需 `node scripts/install-skills.mjs` 更新本机。

---

## 6. 建议粘贴给推进 Agent 的启动词

```text
你是 open-skills companion backlog 的「合入推进」Agent。
阅读并遵守：docs/plans/companion-program-backlog-merge-handoff.md
（若未合入：worktree .worktrees/companion-backlog-merge-handoff/docs/plans/…）

上下文：审查已 pass-with-nits；四卡内容建议 verified；P4 为 nit。
强制顺序：#380 → #379 → #381 → #382（可选 #378）。
对人：一次只打开/合一张；等人说「合 #N」后再跑 merge-discipline。
main 可能已超前 → 每张必须 preflight rebase。
堆叠：#381 含 #379，#382 含二者。
禁止：擅自连合、重新实现、自填 Verification:verified、merge 未授权。
开始：向人确认从 #380 看起，并用系统浏览器打开该 PR。
```

---

## 7. 进度勾选（推进 Agent 维护）

- [ ] #378 handoff 计划（可选）  
- [ ] #380 smoke  
- [ ] #379 prefer-lint（或被 #381 吞并后关闭）  
- [ ] #381 complementary  
- [ ] #382 matt  
- [ ] 主检出 ff；release 版本已出现  
- [ ] 队列 Verification 已按人授权写回  

---

## 8. 文档史

| 日期 | 事件 |
|------|------|
| 2026-12-12 | 人完成审阅意图后撰写；供下一 Agent 按序合入推进 |
