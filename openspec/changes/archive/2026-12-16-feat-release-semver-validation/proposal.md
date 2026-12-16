## Why

`git-release-start` 与 `git-release-finish` 目前只按历史命名推断分支 / tag，不校验版本语义，也不读取仓库自己的发布约定。实际使用中出现了非法版本串（如 `8.3.01` 前导零）被用来开分支 / 打 tag，或 release 分支、tag、仓库 manifest 版本三者不一致的情况，严格 SemVer 解析器（manifest、更新器、发布工具）会直接拒绝，发布链路静默失效。

## What Changes

- `git-release-start` 增加 Phase 0：版本必须是规范 SemVer（拒绝前导零并给出规范建议、等待确认，不自动改写），创建前读取仓库根的 `AGENTS.md` / `CLAUDE.md` / release 文档及项目专属发布 skill，按更严格的仓库约定执行。
- `git-release-start` Phase 1.1 与 Phase 2 增加版本与最终分支名版本段的 SemVer 校验，Phase 5 提醒按仓库约定补做 manifest 版本 / 关联仓库步骤。
- `git-release-finish` 增加无条件的 Phase 1.5：校验 release 分支版本、tag 版本为规范 SemVer 且相互一致；若仓库根 `package.json` 有 `version`，要求其与发布版本一致（不一致即停止并等用户确认，不静默通过、不自动改文件）；同样读取并服从仓库本地约定。
- 更新两个 skill 的 description / version、错误处理与 Common Mistakes 表。

## Capabilities

### New Capabilities

- `release-semver-validation`: release 创建与收尾阶段的版本语义与仓库约定校验能力。

### Modified Capabilities

- 无。

## Impact

- **Skill**：`skills/git-release-start/SKILL.md`、`skills/git-release-finish/SKILL.md`
- **索引**：`docs/generated/skills-index.md`
- **校验**：`npm run lint:deid`、`npm run lint:skill-description`
