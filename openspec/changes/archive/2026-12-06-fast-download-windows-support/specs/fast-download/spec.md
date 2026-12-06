## MODIFIED Requirements

### Requirement: fast-download SHALL use aria2c exclusively as the download engine

The agent MUST use `aria2c` for all download execution under this skill. If `aria2c` is missing, the agent MUST print platform install commands for the detected OS — macOS (`brew install aria2`), Linux (`apt`/`dnf install aria2`), Windows (`winget install -e --id aria2.aria2`, with scoop/choco/official ZIP as documented fallbacks) — and stop. The agent MUST NOT silently switch to wget2, axel, curl, or mwget.

#### Scenario: aria2 present

- **WHEN** a platform-appropriate PATH check finds `aria2c` (Unix: `command -v aria2c`; Windows PowerShell: `Get-Command aria2c`)
- **THEN** the agent proceeds with aria2c for the chosen path

#### Scenario: aria2 missing

- **WHEN** `aria2c` is not on PATH
- **THEN** the agent prints install commands for the detected OS (macOS brew, Linux apt/dnf, Windows winget with documented fallbacks) and stops without invoking another downloader

## ADDED Requirements

### Requirement: fast-download SHALL treat Windows as a first-class platform

macOS, Linux, and Windows MUST be supported equally for install hints, PATH detection, foreground aria2c execution, and command templates. On Windows the agent MUST prefer PowerShell-safe quoting for magnets and paths containing spaces or `&`, and MUST document that a new terminal may be required after install for PATH refresh.

#### Scenario: Windows install hint

- **WHEN** aria2c is missing on Windows
- **THEN** the primary install hint is `winget install -e --id aria2.aria2` (fallbacks may be listed)

#### Scenario: PowerShell magnet quoting

- **WHEN** the agent runs a magnet download on Windows PowerShell
- **THEN** the full magnet URI is passed as one quoted argument so `&` is not interpreted by the shell
