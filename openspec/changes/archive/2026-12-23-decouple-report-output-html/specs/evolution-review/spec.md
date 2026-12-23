# evolution-review Specification

## MODIFIED Requirements

### Requirement: 演化复盘台账 SHALL 以单文件滚动更新

`evolution-review` MUST 把 3 个月滚动台账写入 `docs/reports/evolution/ledger.md`，每次复盘 MUST 原地更新该文件。台账 MUST 以 Markdown 为唯一编辑入口，MUST NOT 生成 `ledger.html`。该路径 MUST NOT 被版本控制忽略；当仓库忽略 `evolution/` 目录时，宿主 MUST 以负向规则 `!docs/reports/evolution/` 排除本目录。

#### Scenario: 首次复盘创建台账

- **WHEN** 第一次演化复盘完成
- **THEN** 创建 `docs/reports/evolution/ledger.md`

#### Scenario: 后续复盘更新同一文件

- **WHEN** 下一次复盘在同一仓库运行
- **THEN** 更新既有的 `ledger.md`，不创建新文件

#### Scenario: 台账不被版本控制忽略

- **WHEN** 检查 `docs/reports/evolution/ledger.md` 的忽略状态
- **THEN** 该文件未被忽略
