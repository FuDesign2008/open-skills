## 1. Slim Wave 2 Skills & Disclose References
- [x] 1.1 Slim `skills/git-release-finish/SKILL.md` (≤180 lines), extract `references/phase-details.md`, add `evals/evals.json`
- [x] 1.2 Slim `skills/opsx-solve-workflow/SKILL.md` (≤180 lines), extract `BRANCHES.md`, add `evals/evals.json`
- [x] 1.3 Slim `skills/merge-discipline/SKILL.md` (≤180 lines), extract `BRANCHES.md` (keep existing `evals/evals.json`)
- [x] 1.4 Slim `skills/opsx-jira-fix-workflow/SKILL.md` (≤180 lines), extract `BRANCHES.md`, add `evals/evals.json`

## 2. Tests, Docs & Verification
- [x] 2.1 Add `scripts/skill-slimming-wave2.test.mjs`
- [x] 2.2 Regenerate `docs/generated/skills-index.md` via `node scripts/gen-skill-docs.mjs`
- [x] 2.3 Verify `node scripts/lint-skill-description.mjs` (0 errors, 0 warnings) and `node --test` (100% pass)
