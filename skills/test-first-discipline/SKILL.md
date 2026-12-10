---
name: test-first-discipline
version: "1.1.0"
user-invocable: false
description: "Thin host for failing-test-first: hard-depends on Superpowers test-driven-development for red-green-refactor; keeps PDCA host contract, test-suite-ensure boundary, and Chinese triggers. Referenced by PDCA execution stages. Triggers — 「测试先行」「先写失败测试」「红绿重构」「TDD 铁律」「test-first」 / test-first discipline, failing test first. Do NOT use as a name alias for tdd or test-driven-development; Do NOT vendor the companion."
dependencies:
  - test-driven-development
---

# Test-First Discipline

> Thin **failing-test-first** host for PDCA workflows. Red–green–refactor methodology is owned by external Superpowers `test-driven-development`. This skill owns prerequisite checks, in-repo overrides, identity (`test-first-discipline`), and the boundary vs `test-suite-ensure`.
>
> Hosts declare `test-first-discipline` in `dependencies` and abort if this skill is missing — no silent fallback.

## Companion

Superpowers `test-driven-development` is **Wired** (frontmatter hard dependency). Matt `tdd` is **secondary** Prefer only (Superpowers-first when both are installed; seams/tests guidance). No Matt thin-wrap. See `docs/COMPANION_SKILLS.md`.

**Must not vendor:** do not add `skills/test-driven-development/` or `skills/tdd/` to this repository.

## Prerequisite skill check

At load (or before enforcing failing-test-first for a behavior change), verify every frontmatter `dependencies` entry. If any is missing, abort with the install table in [reference.md](reference.md) — **no silent degradation** to an in-repo-only TDD copy.

## Iron Law (via companion)

After the prerequisite check passes, load `test-driven-development` and follow it for:

1. Write the failing test (or equivalent automated failing check).
2. Run it and **observe** the failure in the current session.
3. Write the **minimal** production code to pass.
4. Re-run; then refactor if needed while staying green.

If production behavior code was written before step 2: **delete it** and restart from the failing test (companion Iron Law — no "reference" / "adapt while writing tests").

## Host overrides (this skill wins)

These overrides apply even when the companion would be silent or stricter elsewhere:

| Override | Rule |
|----------|------|
| Identity | Directory / `name` stays `test-first-discipline` (not `tdd` / `test-driven-development`) |
| Pure documentation | Exception unless the user asks otherwise |
| User-explicit skip | Allowed with a short recorded reason |
| `test-suite-ensure` | Post-hoc only; a green ensure run MUST NOT be reported as test-first compliance |
| Triggers | Chinese triggers remain in this skill's description for PDCA routing |

Companion exceptions that also apply: throwaway prototypes, generated code, configuration with no behavior under test (ask the human when unsure).

## When it applies

**Applies:** new features, bug fixes, behavior-affecting refactors (after prerequisite check).

**Exceptions** (unless the user asks otherwise): throwaway prototypes; generated code; pure configuration with no behavior under test; pure documentation; **user-explicit skip** with a short recorded reason.

Rationalizing "skip just this once" without an exception or user skip is forbidden.

## Distinct from `test-suite-ensure`

| Skill | Owns |
|-------|------|
| `test-first-discipline` (+ companion) | **Order** — red before production behavior code |
| `test-suite-ensure` | **Post-hoc** — stack detect, scaffold, generate/run coverage for existing logic |

Hosts that use both: follow this skill during behavior implementation; call `test-suite-ensure` afterward for gaps/scaffold (advisory or mandatory per host).

## Forbidden

- Silent degradation when `test-driven-development` is missing
- Vendoring Superpowers TDD into `skills/`
- Claiming test-first compliance after only post-hoc `test-suite-ensure`
- Renaming this skill to `tdd` / `test-driven-development` inside this repository
- Skipping the observed-red step for normal behavior changes without an exception or user skip

## Integration guide

- Hosts: one-line pointer in the execution stage — load this skill for behavior changes; keep `test-suite-ensure` as the separate post-task ensure step.
- Prefer `user-invocable: false`; users reach it through PDCA hosts.
- Compose with `completion-evidence-discipline`: the observed failing (and later passing) run must be fresh evidence when claiming red/green.
