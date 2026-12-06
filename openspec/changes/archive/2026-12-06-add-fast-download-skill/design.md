# Design

## Context

See proposal.md — Why. Behavior is fixed in `specs/fast-download/spec.md`. Repo has no overlapping download-acceleration skill; closest neighbors are `jira-read` (attachments), `unbox-anything` (unpack), `effective-web-research` (page fetch), `session-cleanup` (temp cleanup).

Constraints: English skill body, Chinese triggers, one-line double-quoted description ≤1024, aria2-only engine, de-identified examples, platform-agnostic intents (no agent-tool hardcoding).

## Goals / Non-Goals

**Goals:**

- Progressive disclosure: SKILL.md workflow + `reference.md` templates/pitfalls.
- Ordered pipeline: prereq → path clarify → classify (HTTP vs BT) → Range probe (HTTP) → aria2c foreground → checksum/report.
- Conservative multi-connection defaults with explicit single-connection and rate-limit branches.
- Hard routing boundaries so this skill does not absorb Jira/unpack/research/cleanup.

**Non-Goals:**

- aria2 daemon / JSON-RPC control plane.
- Silent fallback downloaders (wget2/axel/curl/mwget).
- Video-site extractors (yt-dlp) as a first-class path.
- Windows-first packaging; Windows may appear only as a reference note.

## Decisions

### Skill package shaped like other single-action tools

`skills/fast-download/SKILL.md` + `reference.md` + optional `evals/evals.json`, indexed like `unbox-anything` / `macos-permission-align`.

Alternative: docs-only guide under `docs/`. Rejected — not agent-invocable via skill routing.

### aria2c exclusive engine

Missing binary → install hint + stop. Keeps behavior deterministic and matches grilled Q5=A.

Alternative: aria2 → curl fallback chain. Rejected by product decision.

### Range probe before concurrency

HEAD/`Accept-Ranges` + small Range expect 206. No Range → `-x1 -s1` still on aria2c.

Alternative: always `-x16`. Rejected — breaks CDNs, signed URLs, and non-Range servers.

### Default tune `-x 8 -s 8 -k 1M`

Balances throughput vs TLS/429 risk; drop to `-x4 -s4` on limits or short-lived signed URLs. Multi-mirror = multiple URIs to one aria2 job.

### Foreground one-shot

Agent sessions need exit codes and logs in-band. Daemon deferred.

### Description is the trigger surface

Pushy when-to-use + Chinese/English triggers + Do NOT use four neighbors. Body stays procedure-only.

## Risks / Trade-offs

- [Agent still shells out to curl out of habit] → Description push + first workflow step names aria2c only.
- [429 / Cloudflare from high `-x`] → Probe + lower-concurrency branch in reference.
- [Presigned URL expires mid multi-piece] → Conservative `-x`/`-s` and note to re-fetch URL.
- [Secrets in shell history] → Spec forbids argv secrets; skill iron rule + header-file pattern in reference.
- [Trigger collision with jira-read「下载附件」] → Explicit Do NOT use and scenario in spec.
- [Internal identifiers in examples] → `example.com` + de-id lint.

## Migration Plan

Add skill files, AGENTS.md row, regenerate skills-index, archive OpenSpec capability `fast-download`. Rollback = revert the feature commit. No runtime data migration.

## Open Questions

None for this change; wget2/axel remain documented only as external landscape notes if mentioned at all, not as execution paths.
