---
name: feature-branch-closeout
version: "1.2.1"
user-invocable: false
description: "Thin host for post-verify branch closeout: hard-depends on Superpowers finishing-a-development-branch for finish habits; keeps green-or-Pending gate, four-option menu, merge→merge-discipline (not companion local merge), PR→delivery-discipline, Continue/worktree cleanup, and Chinese triggers. Triggers — 「分支收尾」「feature 收尾菜单」「合入或保留分支」「branch closeout」 / feature branch closeout, post-verify branch menu. Do NOT use as a name alias for finishing-a-development-branch; Do NOT vendor the companion."
dependencies:
  - merge-discipline
  - delivery-discipline
  - finishing-a-development-branch
---

# Feature Branch Closeout

> Thin **post-verify closeout** host for PDCA workflows. Finish habits (verify-before-menu, environment detection) may come from external Superpowers `finishing-a-development-branch`. This skill owns prerequisite checks, the green-or-Pending gate, the four-option menu, merge/delivery handoffs, Continue / worktree cleanup, identity (`feature-branch-closeout`), and Chinese triggers.
>
> Hosts declare `feature-branch-closeout` in `dependencies` and abort if this skill is missing — no silent fallback.

## Companion

Superpowers `finishing-a-development-branch` is **Wired** (frontmatter hard dependency). See `docs/COMPANION_SKILLS.md`.

**Must not vendor:** do not add `skills/finishing-a-development-branch/` to this repository.

## Prerequisite skill check

At load (or before presenting the closeout menu), verify every frontmatter `dependencies` entry. If any is missing, abort with the install table in [reference.md](reference.md) — **no silent degradation**.

## When this applies

After verification is **green**, or every incomplete check is labeled **Pending** with an exact action — and after OpenSpec archive when the host requires archive before closeout — and after optional `delivery-discipline` when the host runs delivery before the menu. Do not claim the branch work is finished without presenting the menu (unless the user already gave an explicit closeout choice this turn).

The companion’s “tests failing → stop, no menu” habit yields to this gate: labeled Pending items still allow the closeout menu.

## Iron Law (via companion + overrides)

After the prerequisite check passes, the agent MAY load `finishing-a-development-branch` for non-conflicting finish habits (e.g. run tests before claiming ready to close out; detect normal repo vs worktree vs detached HEAD). **In-repo overrides always win** for the green-or-Pending gate, menu shape, and protected-branch merge.

## Host overrides (this skill wins)

| Override | Rule |
|----------|------|
| Identity | Directory / `name` stays `feature-branch-closeout` (not `finishing-a-development-branch`) |
| Green-or-Pending gate | Present the menu when verify is green **or** every incomplete check is labeled Pending with an exact action; do not withhold the menu solely because the companion stops on red tests |
| Menu | Four options minimum: **open/update PR**, **merge**, **keep branch**, **continue development** (not companion’s three-option local-merge menu alone) |
| Merge | Protected-target merge → load `merge-discipline` Parts **A→B→R→C→D**; companion “merge back locally” is **not** that path |
| PR | Open/update PR → load `delivery-discipline` (need-delivery + commit/PR); do not start merge-discipline |
| Continue / cleanup | Continue = no merge gates; optional worktree cleanup composes with `git-worktree-discipline` (destroy only; no create here) |
| Triggers | Chinese triggers remain in this skill's description for PDCA routing |

## Closeout menu (minimum)

Present intent clearly; agent picks native structured-question capability or prose:

1. **Open / update PR** — load `delivery-discipline` (need-delivery gate + commit if needed + create/refresh PR); stop (no merge)
2. **Merge** — merge into the protected target (then run `merge-discipline`)
3. **Keep branch** — leave branch as-is; no merge
4. **Continue development** — stay on branch for more work; no merge

Optional (when applicable): detect worktree / detached HEAD / isolation created via `git-worktree-discipline` and offer cleanup; **discard** only with explicit strong confirmation. Do **not** create new isolation here. Post-merge local workspace sync is owned by `merge-discipline` Part D, not this menu.

## Merge path

If the choice is **merge** (or the user later says merge):

1. Load `merge-discipline`
2. Run Parts **A → B → R → C → D**
3. Only then execute the platform merge

Do **not** copy rebase / coverage / tip-pin prose into this skill. Do **not** substitute the companion’s local merge-back for this path.

## Non-merge paths

**Keep** / **continue**: do **not** start merge-discipline coverage or tip pinning for a merge.

**PR-only** (option 1): load `delivery-discipline`; do **not** start merge-discipline.

## Forbidden

- Silent degradation when `finishing-a-development-branch` (or other frontmatter deps) is missing
- Vendoring Superpowers finishing-a-development-branch into `skills/`
- Silently merging without the menu (unless user already ordered merge explicitly — then still run `merge-discipline`)
- Using companion local merge as the protected-branch merge path
- Embedding merge-discipline Parts A→B→R→C→D inline
- Inlining commit/push/PR-create steps that belong in `delivery-discipline`
- Renaming this skill to `finishing-a-development-branch` inside this repository

## Integration guide

- Hosts: after archive/verify, optionally load `delivery-discipline` when delivery is expected, then one-line — load `feature-branch-closeout` for the menu; on merge, it loads `merge-discipline`.
- Prefer `user-invocable: false`; reach via PDCA hosts.
- Order: archive (if any) + diff check → **optional `delivery-discipline`** → **this menu** → merge-discipline only if merge selected.
