## 1. Skill

- [x] 1.1 创建 `skills/first-principles-answer/SKILL.md`（英文正文、单行双引号 description、含中文触发词）
- [x] 1.2 写明工作流：解析预算与单位 → 找决定性属性 → 多稿压缩 → 静默计数 → 只输出答案
- [x] 1.3 写明计数口径与输出契约
- [x] 1.4 写明信息不足与边界路由
- [x] 1.5 增加 `scripts/count-units.mjs` 与 `count-units.test.mjs`，并在 SKILL.md 中引用

## 2. Evals

- [x] 2.1 创建 `evals/evals.json`，覆盖精确 32 字、10 词、中英混排、信息不足、不该触发
- [x] 2.2 `count-units.test.mjs` 覆盖中文、英文、标点三类计数

## 3. Verification

- [x] 3.1 `node scripts/gen-skill-docs.mjs` 生成索引
- [x] 3.2 `npm run lint:skill-description`
- [x] 3.3 `npm run lint:deid`
- [x] 3.4 `npm test`

## 4. Contract

- [x] 4.1 主 spec：`first-principles-answer`
- [x] 4.2 归档 change 并合入主 spec
