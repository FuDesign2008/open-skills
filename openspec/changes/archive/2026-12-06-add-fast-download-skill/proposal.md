# Proposal

## Why

Agents in this repo frequently need large HTTP(S) artifacts (ISOs, releases, datasets) but have no skill for fast, recoverable downloads. Blind `curl` or untuned downloaders waste bandwidth and fail on Range limits, missing tools, or missing checksums. Research (2026-12-05) confirms `aria2c` as the highest-ceiling CLI when tuned; the gap is an agent-facing procedure, not another HTTP client.

## What Changes

- Add user-invocable `fast-download` (`skills/fast-download/SKILL.md`): English body, Chinese (+ English) triggers, hybrid default-execute / advice-only mode.
- Engine is **aria2 only** (`aria2c`): missing binary → print install commands and stop (no silent wget2/axel/curl swap).
- Primary path: HTTP(S) (+ optional FTP) with Range/`Accept-Ranges` probe; without Range use `aria2c -x1 -s1`. Secondary path: magnet / `.torrent` (Metalink noted in reference).
- Hard contracts: explicit output path; checksum when digest known; secrets not on shell command lines; foreground one-shot (no daemon/RPC in v1).
- Clear Do NOT use boundaries vs `jira-read`, `unbox-anything`, `effective-web-research`, `session-cleanup`.
- Add `skills/fast-download/reference.md` (command templates, decision tree, pitfalls, install).
- Optional `skills/fast-download/evals/evals.json` for trigger/boundary cases.
- Regenerate `docs/generated/skills-index.md` and add a row to the `AGENTS.md` skill table.

## Capabilities

### New Capabilities

- `fast-download`: Agent-driven large-file / accelerated download via aria2c — probe, execute or advise, BT secondary path, safety/land/checksum contracts, and routing boundaries.

### Modified Capabilities

(none — existing requirement text is unchanged)

## Impact

- New files: `skills/fast-download/SKILL.md`, `skills/fast-download/reference.md`, optionally `evals/evals.json`.
- Generated: `docs/generated/skills-index.md`.
- Doc row: `AGENTS.md` skill table.
- New spec: `openspec/specs/fast-download/spec.md` (after archive).
- Runtime dependency outside the repo: `aria2` package (`aria2c` on PATH).
- Examples use generic hosts (`example.com`) only (de-id lint).
