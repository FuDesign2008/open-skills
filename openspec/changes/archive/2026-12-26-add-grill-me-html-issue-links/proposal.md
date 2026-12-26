## Why

`grill-me-html` 生成的 HTML 页面中，Jira issue（如 `PROJECT-123`）和 MR（如 `MR !2647`）经常被写成纯文本而不是超链接，用户无法点击跳转到工单/MR 详情页查看上下文。根因是 skill 的 Page Contract、`reference.md` 大纲与 `round-shell.html` 均未规定超链接格式与 URL 解析规则，`validate-html-page.mjs` 也不检查链接。同时受脱敏铁律约束，skill 内不能硬编码内部 Jira/GitLab 域名或内部工单前缀。

## What Changes

- `SKILL.md` Page Contract、`reference.md`（Round / 单题 / UI 大纲共用规则节）与 `assets/round-shell.html` 增加超链接契约：
  - 正文中的 Jira issue、MR、GitHub issue/PR、文档/设计稿外部 URL 渲染为 `<a href="..." target="_blank" rel="noopener noreferrer">原始标识文字</a>`，链接文字保留原始编号，不用「点这里」类泛化文案。
  - `href` 三级解析优先级：会话/工具输出已有完整 URL → 已知 Jira base URL / Jira CLI 配置或 `git remote get-url origin` 推导（GitLab `/-/merge_requests/<iid>`）→ 只读工具补查；严禁猜域名。
  - 无法可靠解析 base URL 时，用 `<span class="unlinked-ref">KEY-123</span>` 保留纯文本，不编造链接。
- `scripts/validate-html-page.mjs` 新增强制检查：
  - 所有 `<a>` 必须有非空可导航 `href`（`http://` / `https://` / `file://`），拦截空值与 `#` 片段占位。
  - 可见正文（剔除 `<a>`、`<code>`、`<pre>`、`<head>`、`<style>`、`unlinked-ref` 元素与注释）中出现未链接的工单风格 key（排除 `UTF`/`HTTP`/`SHA` 等常见非前缀）时报错；裸 `!123` 不进硬正则。
- 新增 validator 单元测试与契约测试断言，示例统一使用 `example.com` 公共占位。

## Capabilities

### New Capabilities

- 无。

### Modified Capabilities

- `grill-me-html`: 新增外部工单/MR 引用超链接行为契约与静态校验器链接检查（以 ADDED requirements 追加到既有 capability）。

## Impact

- **Skill**：`skills/grill-me-html/SKILL.md`、`reference.md`、`assets/round-shell.html`、`scripts/validate-html-page.mjs`
- **测试**：`scripts/grill-me-html-contract.test.mjs`、新增 `scripts/grill-me-html-links.test.mjs`
- **OpenSpec**：本 change → 验证后 archive 并入 `openspec/specs/grill-me-html/spec.md`
