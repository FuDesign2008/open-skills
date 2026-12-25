# skill-slimming-wave2 Specification

## Purpose

Defines the progressive-disclosure line budgets, companion reference disclosure, and de-identified evaluation suite contracts for the four Wave 2 slimmed skills (`git-release-finish`, `opsx-solve-workflow`, `merge-discipline`, and `opsx-jira-fix-workflow`).

## Requirements

### Requirement: Wave 2 slimmed skills SHALL maintain concise SKILL.md spines with progressive disclosure

The four Wave 2 skills (`git-release-finish`, `opsx-solve-workflow`, `merge-discipline`, `opsx-jira-fix-workflow`) SHALL keep their `SKILL.md` entry files at or below 180 lines while disclosing detailed command recipes and conditional branches into companion Markdown files (`references/phase-details.md` or `BRANCHES.md`).

#### Scenario: Line budget and companion disclosure verified

- **WHEN** `node --test scripts/skill-slimming-wave2.test.mjs` runs
- **THEN** each of the four Wave 2 `SKILL.md` files is ≤180 lines and its companion disclosed file exists

### Requirement: Wave 2 slimmed skills SHALL ship valid de-identified evaluation suites

Every Wave 2 slimmed skill SHALL include an `evals/evals.json` file containing at least five de-identified evaluation cases covering positive, edge, and negative scenarios.

#### Scenario: Eval suites validated

- **WHEN** `node --test scripts/skill-slimming-wave2.test.mjs` inspects `skills/<name>/evals/evals.json`
- **THEN** each file parses as valid JSON with `skill_name` matching the directory and at least 5 non-empty test cases
