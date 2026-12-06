# Proposal

## Why

Wave 1 Prefer annotations do not change runtime: `completion-evidence-discipline` still runs as Prefer-only Strong when Superpowers is absent, so “prefer open-source companions” stays documentation-only. After the first strong thin-wrap (`test-first-discipline` → `test-driven-development`), the next Strong mapping is completion evidence → Superpowers `verification-before-completion`.

## What Changes

- Convert `completion-evidence-discipline` into a thin host: frontmatter `dependencies` includes Superpowers `verification-before-completion`; prerequisite check aborts with install table; body delegates the fresh-verification gate methodology to the companion and retains in-repo overrides (opened-UI screenshot inspection, Executed/Pending honesty with `staged-review-flow`, orthogonality vs `runtime-verification-discipline`, Chinese triggers, PDCA host identity).
- **Must not vendor** `skills/verification-before-completion/`.
- Update Prefer / Wired language in `docs/COMPANION_SKILLS.md` for this skill (Strong → Wired); leave `feature-branch-closeout` as the remaining Strong Prefer-only row.
- Record smoke acceptance: missing companion → abort; with companion installed → dependency check / Wired docs consistent; optional manual dual-flag install note (not CI).
- Host frontmatter graphs stay pointing at `completion-evidence-discipline` only (indirect companion requirement).
- Out of scope: closeout wrap, matt Prefer, Prefer lint/CI, gstack, host dependency-id renames, installing `using-superpowers` by default.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `completion-evidence-discipline`: Thin-host + hard companion dependency on `verification-before-completion`; abort when missing; retain in-repo overrides (opened-UI, honesty labels, orthogonality).
- `companion-skills`: Mark `completion-evidence-discipline` as Wired (hard-dependent), not Prefer-only Strong; keep allowlists; Strong Prefer-only remains `feature-branch-closeout` until separately wrapped.

## Impact

- Skills: `skills/completion-evidence-discipline/SKILL.md` (+ `reference.md` for missing-notice install table).
- Docs: `docs/COMPANION_SKILLS.md`, `AGENTS.md` dependency column, `docs/generated/skills-index.md` (regen).
- Runtime: PDCA hosts that strong-depend on `completion-evidence-discipline` will abort verification/completion gates unless Superpowers `verification-before-completion` is installed locally.
- External: `npx skills add https://github.com/obra/superpowers.git --skill verification-before-completion` (or `--with-superpowers` bundle).
