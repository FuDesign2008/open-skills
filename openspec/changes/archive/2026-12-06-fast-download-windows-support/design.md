# Design

## Context

See proposal.md — Why. Baseline skill/spec omit Windows install rows; archived Non-Goals called Windows reference-only. Product now requires first-class parity on the same PR branch.

## Goals / Non-Goals

**Goals:**

- Install + detect + quote correctly on Windows without changing the aria2-only engine or foreground-one-shot rule.
- Keep SKILL.md lean; put winget/scoop/choco/ZIP and pitfalls in reference.md.

**Non-Goals:**

- Windows service / daemon / scheduled-task runners.
- Shipping a bundled aria2 binary in the repo.
- Requiring a minimum aria2 version gate.

## Decisions

### winget primary

`winget install -e --id aria2.aria2` matches `unbox-anything` style and researched package id (2026-12-06). Scoop/choco/GitHub `win-64bit` ZIP as fallbacks.

### PowerShell-first templates

Agent sessions on Windows are typically PowerShell; magnet `&` and spaced `-d`/`-o` need double quotes. Note cmd/Git Bash briefly.

### PATH detection

Unix: `command -v aria2c`. Windows: `Get-Command aria2c`. Accept `aria2c.exe` via PATH alias.

### Spec MODIFIED + ADDED

Update the exclusive-engine requirement’s install enum and present-scenario; add an explicit three-platform requirement so future edits cannot drop Windows silently.

## Risks / Trade-offs

- [PATH stale after winget] → Tell agent to open a new shell / re-check PATH.
- [Long path error 16] → Prefer short `-d` roots on Windows (reference pitfall).
- [mingw no daemon / no TLS1.3] → Irrelevant to v1 foreground HTTP; optional note only.

## Migration Plan

Edit skill + delta spec on `feat/add-fast-download-skill`, archive into main `fast-download` spec, push PR #375. Rollback = revert the follow-up commit.

## Open Questions

None.
