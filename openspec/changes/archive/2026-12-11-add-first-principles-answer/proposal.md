## Why

用户经常需要把一次决策压缩成一句可转述的话，并给出硬字数上限（如「从第一性原理出发，32 字说明为什么推荐 A 而不是 B」）。现有 skill 中，`explain-clearly` 面向概念解释，`essence-diagnosis` 面向复杂问题根因诊断，`think-big` 面向战略展开，没有一个负责「在硬预算内只给出决定性理由」。缺少该 skill 时，模型容易复述问题、罗列特征或用形容词替代因果，字数也常超限。

## What Changes

- 新增 `first-principles-answer`：解析问题、选项、预算与计数单位；找出决定答案的单一因果属性；压缩到预算内并静默校验字数。
- 增加确定性计数脚本 `scripts/count-units.mjs`（CJK 字符计 1、连续拉丁/数字 token 计 1、标点与空白不计；`--words` 按空白分词且 CJK 逐字计）及单测，避免模型自报字数失真。
- 明确计数口径：CJK 字符计 1，连续拉丁/数字 token 计 1，标点与空白不计；用户说「words」时按空白分词，CJK 仍逐字计。
- 明确输出契约：默认只返回答案句，不加前言、列表或方法说明；仅在用户要求核对时附 `count=N`。
- 明确信息不足时的行为：在预算内用一句话说明缺什么，不编造理由。
- 明确边界：概念解释走 `explain-clearly`，根因诊断走 `essence-diagnosis`，战略展开走 `think-big`。
- 增加 `evals/evals.json`：覆盖精确中文字数、英文词数、中英混排、信息不足、不该触发五类。

## Capabilities

### New Capabilities

- `first-principles-answer`: 在硬字数/词数预算内输出决定性理由的压缩回答能力。

### Modified Capabilities

- 无。

## Impact

- **Skill**：`skills/first-principles-answer/SKILL.md`、`skills/first-principles-answer/scripts/count-units.mjs`、`skills/first-principles-answer/scripts/count-units.test.mjs`、`skills/first-principles-answer/evals/evals.json`
- **索引**：`docs/generated/skills-index.md`（由 `node scripts/gen-skill-docs.mjs` 生成）
- **测试**：`npm run lint:skill-description`、`npm run lint:deid`、`npm test`
