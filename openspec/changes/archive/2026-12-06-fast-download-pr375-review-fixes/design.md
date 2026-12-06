# Design

## Context

See proposal.md — Why. Addresses PR #375 Spec-axis Important findings and one Standards Minor.

## Goals / Non-Goals

**Goals:** Align skill + reference + spec so Range, Windows probes, and secrets match the contract; keep templates single-sourced.

**Non-Goals:** Changing default `-x/-s` tunes; adding daemon support; shipping curl wrappers.

## Decisions

### GET-first Range probe

`curl -s -D - -o /dev/null -H 'Range: bytes=0-0' URL` as primary. HEAD optional only. Avoids CDN HEAD false-negatives.

### `curl.exe` on Windows

PowerShell `curl` → Invoke-WebRequest; document `curl.exe` explicitly.

### Secrets via `--conf-path` / `--load-cookies`

Drop env/header-file wording from Iron Rule and Spec.

### BT template single source

SKILL magnet line matches reference (`aria2c -c -d … "magnet…"`); no SKILL-only `--bt-metadata-only=false`.

## Risks / Trade-offs

- [Agents still type `curl` on PowerShell] → Explicit `curl.exe` in reference + Windows scenario.
- [Conf file left on disk] → Keep delete-after-run in reference.

## Migration Plan

Lean change on `feat/add-fast-download-skill`, archive, push #375, re-run Part R on new tip.

## Open Questions

None.
