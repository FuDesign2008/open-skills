## 1. git-release-start

- [x] 1.1 增加 Phase 0：规范 SemVer 校验（拒绝前导零、给建议、等确认）与仓库本地发布约定读取
- [x] 1.2 Phase 1.1 / Phase 2 增加版本与分支名版本段的 SemVer 校验
- [x] 1.3 Phase 5 提醒按仓库约定补做 manifest 版本 / 关联仓库步骤
- [x] 1.4 更新 Error handling 与 Common mistakes

## 2. git-release-finish

- [x] 2.1 增加无条件 Phase 1.5：release 分支版本、tag 版本 SemVer 校验与一致性
- [x] 2.2 Phase 1.5 增加 `package.json` version 一致性校验（不一致停止并等确认）
- [x] 2.3 Phase 1.5 读取仓库本地发布约定并覆盖通用默认
- [x] 2.4 更新 Phase map、unconditional 说明与 Common Mistakes

## 3. Verification

- [x] 3.1 `node scripts/gen-skill-docs.mjs`
- [x] 3.2 `node scripts/lint-skill-deidentification.mjs`
- [x] 3.3 `node scripts/lint-skill-description.mjs`
- [x] 3.4 `openspec validate feat-release-semver-validation`
