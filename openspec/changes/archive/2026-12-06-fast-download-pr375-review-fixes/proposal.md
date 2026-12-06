# Proposal

## Why

PR #375 dual-axis review failed on the Spec axis (3× Important ≥80): Range probes are HEAD-only and can false-negative; Windows first-class templates omit PowerShell-safe `curl.exe` probes; secrets wording still endorses env/header-file channels that put secrets on argv or do not exist in aria2. A Standards Minor also flags divergent BT magnet templates between SKILL and reference.

## What Changes

- Prefer GET tiny-Range probes (HEAD optional; GET fallback before single-connection).
- Document `curl.exe` PowerShell probes next to Unix curl.
- Align secrets Iron Rule + Spec with `--conf-path` / `--load-cookies`; forbid expanding secrets into `--header`.
- Unify BT magnet template (drop SKILL-only `--bt-metadata-only=false`).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `fast-download`: Range probe method, Windows probe templates, and secrets channel contract.

## Impact

- `skills/fast-download/SKILL.md`, `reference.md`
- `openspec/specs/fast-download/spec.md` after archive
- Unblocks Part R merge gate on tip after re-review
