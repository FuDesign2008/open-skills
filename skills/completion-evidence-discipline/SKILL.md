---
name: completion-evidence-discipline
version: "1.2.0"
user-invocable: false
description: "Thin host for completion claims: hard-depends on Superpowers verification-before-completion for evidence-before-claims; keeps opened-UI screenshot inspection, Executed/Pending honesty, orthogonality vs runtime-verification-discipline, and Chinese triggers. Referenced by PDCA verification stages. Triggers — 「完成须有证据」「验证证据纪律」「宣称完成前验证」「completion evidence」 / completion evidence discipline, fresh verification evidence. An opened-UI pass claim cites a non-empty image saved this turn. Do NOT use as a standalone product workflow; Do NOT vendor the companion."
dependencies:
  - verification-before-completion
---

# Completion Evidence Discipline

> Thin **fresh-evidence** host for PDCA workflows. Evidence-before-claims methodology is owned by external Superpowers `verification-before-completion`. This skill owns prerequisite checks, in-repo overrides, identity (`completion-evidence-discipline`), opened-UI inspection, and honesty composition with `staged-review-flow`.
>
> Hosts declare `completion-evidence-discipline` in `dependencies` and abort if this skill is missing — no silent fallback.

## Companion

Superpowers `verification-before-completion` is **Wired** (frontmatter hard dependency). See `docs/COMPANION_SKILLS.md`.

**Must not vendor:** do not add `skills/verification-before-completion/` to this repository.

## Prerequisite skill check

At load (or before enforcing the fresh-evidence gate for a completion claim), verify every frontmatter `dependencies` entry. If any is missing, abort with the install table in [reference.md](reference.md) — **no silent degradation** to an in-repo-only companion copy.

## Iron Law (via companion)

After the prerequisite check passes, load `verification-before-completion` and follow it for:

1. Identify which command or check proves the claim.
2. Run that check **fresh in the current turn**.
3. Read the full output / exit status.
4. Verify the output actually supports the claim.
5. Only then make the claim (or label **Pending** with the exact action still required).

## Host overrides (this skill wins)

These overrides apply even when the companion would be silent or stricter elsewhere:

| Override | Rule |
|----------|------|
| Identity | Directory / `name` stays `completion-evidence-discipline` (not `verification-before-completion`) |
| Opened-UI | Pass claims for checks that opened a UI cite a non-empty png/jpg/jpeg/webp saved this turn; inspect the image this turn; blank/black/wrong-screen/uninspected stay Pending |
| Honesty labels | Compose with `staged-review-flow`: **Executed** = this-turn command + concise summary; **Pending** = exact remaining action |
| Orthogonality | Distinct from `runtime-verification-discipline` (freshness vs environment/executor); a pass claim must satisfy both |
| Triggers | Chinese triggers remain in this skill's description for PDCA routing |

## Opened-UI inspection (override detail)

When the check opened a UI, fresh evidence includes a filesystem path to a non-empty png, jpg, jpeg, or webp saved this turn. A path with no such file does not support a pass claim. Checks that did not open a UI do not require an image. Before an opened-UI image supports the check, look at the saved image in this turn. A blank frame, a solid black frame, or an image with no readable interface stays pending and states that the capture is still required. A readable interface that is not the screen this check was supposed to open stays pending and states the expected screen and what the image shows. If the image was not inspected, the item stays pending and states that the image was not inspected. Keep the file. Do not treat any of those as the expected capture.

## Forbidden

- Silent degradation when `verification-before-completion` is missing
- Vendoring Superpowers verification-before-completion into `skills/`
- Reporting “all green” / “verified” when no verifying command was run this turn
- Treating designed scenarios or unchecked assertions as executed passes
- Renaming this skill to `verification-before-completion` inside this repository

## Integration guide

- Hosts: one-line pointer at verification / closeout — load this skill; do not paste the Iron Law or opened-UI screenshot inspection prose.
- `staged-review-flow`: honesty rule MUST compose with this gate (Executed ⇒ fresh evidence).
- Orthogonal to `runtime-verification-discipline`: this skill gates evidence *freshness* (did you run it this turn); that skill gates verification *environment and executor* (which tier, who ran it, sufficient?). A pass claim must satisfy both.
- Prefer `user-invocable: false`; users reach it through PDCA hosts.
