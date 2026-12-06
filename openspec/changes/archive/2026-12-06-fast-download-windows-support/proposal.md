# Proposal

## Why

`fast-download` already ships on PR #375 but install guidance and the OpenSpec install enum cover only macOS/Linux. Agents on Windows cannot satisfy the missing-aria2 path without inventing install commands. Product decision: treat Windows as a first-class platform alongside macOS and Linux.

## What Changes

- Extend `fast-download` Prerequisites / reference install tables with Windows (`winget` primary; scoop/choco/official ZIP fallbacks).
- Prefer PowerShell command templates for quoting magnets and spaced paths; document PATH refresh and long-path pitfalls.
- Detect `aria2c` on PATH via platform-appropriate checks (`Get-Command` on PowerShell; `command -v` on Unix).
- Update OpenSpec `fast-download`: MODIFIED install/detection wording; ADDED explicit three-platform support requirement.
- Keep engine exclusive to aria2c; no daemon; no silent downloader fallback.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `fast-download`: First-class Windows support — install channels, PATH detection, PowerShell-oriented templates, and platform-parity requirements.

## Impact

- Files: `skills/fast-download/SKILL.md`, `reference.md`, optionally `evals/evals.json`.
- Spec: `openspec/specs/fast-download/spec.md` after archive.
- No change to AGENTS.md category row beyond existing `fast-download` entry.
