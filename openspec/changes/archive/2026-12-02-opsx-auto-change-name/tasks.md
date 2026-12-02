# Tasks

## 1. opsx-solve-workflow prose

- [x] 1.1 Rewrite Stage 0 prep steps: settle + announce name; no manual name confirm; keep create after Stage 1 confirmation
- [x] 1.2 Align Stage 1 create/auto paragraphs and Common mistakes row with settled-name contract
- [x] 1.3 Update `reference.md` Stage 1 template (settled name + problem confirmation)
- [x] 1.4 Bump `opsx-solve-workflow` frontmatter version

## 2. opsx-jira-fix-workflow prose

- [x] 2.1 Update Mode-difference table Stage 1 / Stage 3 naming rows
- [x] 2.2 Rewrite Stage 1 manual naming + create path (announce, create, continue; no name wait)
- [x] 2.3 Rewrite Stage 3 to drop name re-confirm; keep naming rule + create/validate
- [x] 2.4 Bump `opsx-jira-fix-workflow` frontmatter version

## 3. Verify

- [x] 3.1 `openspec validate opsx-auto-change-name --strict`
- [x] 3.2 Grep both skills for residual “candidate … wait for confirmation” / “confirm the change name” name-gate wording (continue-fix disambiguation may remain)
- [x] 3.3 `npm run lint:skill-description` on touched skills if description changed (skip if unchanged)
