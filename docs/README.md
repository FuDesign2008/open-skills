# 文档索引

| 文档 | 适合谁 | 内容 |
|------|--------|------|
| [../README.md](../README.md) | 所有人 | 项目简介；**npx 通用安装**；排错见 INSTALL |
| [INSTALL.md](INSTALL.md) | 要复制命令、查范围、排错的用户 | **通用安装**（npx）详解、常见问题 |
| [COMPANION_SKILLS.md](COMPANION_SKILLS.md) | 安装伴生包 / 对照 Prefer | Superpowers + mattpocock 伴生策略、允许列表、Prefer 表（不含 gstack） |
| [generated/skills-index.md](generated/skills-index.md) | 所有人 | 全部 skill 的版本、可唤起性、描述（触发条件）；由脚本生成，页首有维护提示 |
| [competitive-research-behavior-first-case.md](competitive-research-behavior-first-case.md) | 贡献者 / Skill 作者 | 两起编辑器缺陷的竞品调研复盘：行为层、来源档和光标落点已进入 `competitive-research`；单步按键操作手册不进技能 |
| [figma-pixel-fidelity-mask-incident.md](figma-pixel-fidelity-mask-incident.md) | 贡献者 / Skill 作者 | Figma 像素保真被 CSS mask 破坏的事件复盘与早期单 skill 草案 |
| [figma-pixel-fidelity-research.md](figma-pixel-fidelity-research.md) | 贡献者 / Skill 作者 | Figma MCP 官方能力 + 社区 skill 深潜；**双 skill**（实现 / 检查）架构草案 |
| [git-worktree-multi-repo-local-verify-case.md](git-worktree-multi-repo-local-verify-case.md) | 贡献者 / Skill 作者 | 多仓 git worktree 本地验证真案例：兄弟路径断裂、联调分层、对 `git-worktree-discipline` 的启示 |
| [git-release-finish-multi-repo-analysis.md](git-release-finish-multi-repo-analysis.md) | 贡献者 / Skill 作者 | 多仓 release 收尾实战（5 仓 × 2 版本、8 个执行单元）：4 项改进建议 —— `merge_status` 卡住处置、ff 大规模冲突的 squash 变体、冲突子集差分验证、Phase 0 正则误报；附分支识别陷阱与 squash 路径的内容等价性验证手法 |
| [merge-coverage-gate-bypass-incident.md](merge-coverage-gate-bypass-incident.md) | 贡献者 / Skill 作者 | 合并前覆盖率门控被绕过的事件复盘 |
| [concept-explanation-dual-track.md](concept-explanation-dual-track.md) | 贡献者 / Skill 作者 | 双轨讲解法（理性+感性认识）方法论与两个脱敏 IPC 问答范例；`explain-clearly` skill 的素材来源 |
| [goal-driven-intake-depth-analysis.md](goal-driven-intake-depth-analysis.md) | 贡献者 / Skill 作者 | 真实案例对照分析：goal-driven-* 与 solve-workflow 的核对粒度差距（6 个结构性根因 + 5 条改进建议）；granularity-alignment 变更的素材来源 |
| [goal-driven-queue-child-question-leak-incident.md](goal-driven-queue-child-question-leak-incident.md) | 贡献者 / Skill 作者 | v2.14 首战复盘：入队深谈后子运行仍泄漏提问（5 根因 + 6 建议，stage-exit-policy 变更的素材来源；与上文互补：深度不足 vs 深度足够仍泄漏） |
| [super-agent-essence-analysis.md](super-agent-essence-analysis.md) | 贡献者 / 架构设计者 | Super-agent 原型与对话记录的双源对照：10 项可吸收精华、与本仓 skill 的映射、Watchdog 与状态机的分歧、三期落地建议 |

### 给维护者与贡献者

如果你要改仓库、提 PR，除了上表里的安装文档，通常还会翻到这些位置：

- **本页（docs/README.md）**：只是在文档之间指路，没有安装步骤。
- **[README.md](../README.md)**：给访客看项目是什么、怎么安装。
- **[INSTALL.md](INSTALL.md)**：**通用安装**（npx）与常见问题。
- **[AGENTS.md](../AGENTS.md)**：仓库结构、协作约定、验证命令，偏「在仓库里干活」时查。
- **[SKILL_DISTRIBUTION.md](SKILL_DISTRIBUTION.md)**：skill 分发约定——`openspec-*` 为工程级配置（已标 `metadata.internal`），`openspec update` 后需跑 `npm run mark:openspec-internal` 重标记。

改了任意 **`skills/`** 下的 `SKILL.md` 之后，请在仓库根目录执行：

```bash
node scripts/gen-skill-docs.mjs
```

然后把生成出来的 **`docs/generated/skills-index.md`** 和代码一起提交，这样 PR 里的技能列表才会和源文件一致（CI 也会按这个文件检查）。
