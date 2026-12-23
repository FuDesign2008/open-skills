import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scanTextForMarkers } from '../skills/git-conflict-resolve/scripts/check-conflict-markers.mjs'
import {
  readSkillDependencies,
  resolveTransitiveDependencies,
  validateRepoDependencies,
} from './install-skills.mjs'

const root = new URL('..', import.meta.url)
const read = (rel) => readFileSync(new URL(rel, root), 'utf8')
const countLines = (text) => text.split(/\r?\n/).length

test('pilot skills meet line-budget targets', () => {
  const conflict = read('skills/git-conflict-resolve/SKILL.md')
  const solve = read('skills/solve-workflow/SKILL.md')
  assert.ok(countLines(conflict) <= 150, `git-conflict-resolve is ${countLines(conflict)} lines (>150)`)
  assert.ok(countLines(solve) <= 180, `solve-workflow is ${countLines(solve)} lines (>180)`)
})

test('solve-workflow removes runtime Prerequisite Skill Check boilerplate while keeping frontmatter dependencies', () => {
  const solve = read('skills/solve-workflow/SKILL.md')
  assert.doesNotMatch(solve, /## Prerequisite Skill Check/)
  assert.doesNotMatch(solve, /## ⚡ Quick Reference/)
  assert.doesNotMatch(solve, /## Common Mistakes/)
  assert.match(solve, /^dependencies:\n  - solution-review/m)
  assert.match(solve, /\[`BRANCHES\.md`\]\(BRANCHES\.md\)/)
})

test('check-conflict-markers enforces pair-first verdict', () => {
  const realConflict = 'a\n<<<<<<< HEAD\nfoo\n=======\nbar\n>>>>>>> release/1.0\nb\n'
  const r1 = scanTextForMarkers(realConflict)
  assert.equal(r1.hasResidue, true)
  assert.deepEqual(r1.markerLines, [2, 6])

  const pureEquals = 'Title\n=======\nBody text\n'
  const r2 = scanTextForMarkers(pureEquals)
  assert.equal(r2.hasResidue, false)
  assert.equal(r2.pureEqualsOnly, true)

  const clean = 'export const x = 1\n'
  const r3 = scanTextForMarkers(clean)
  assert.equal(r3.hasResidue, false)
  assert.equal(r3.pureEqualsOnly, false)
})

test('install-skills resolves transitive in-repo and external dependencies from frontmatter', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'open-skills-deps-'))
  try {
    const repo = join(tmp, 'repo')
    const installed = join(tmp, 'installed')
    mkdirSync(join(repo, 'skills', 'host'), { recursive: true })
    mkdirSync(join(repo, 'skills', 'mid'), { recursive: true })
    mkdirSync(join(repo, 'skills', 'leaf'), { recursive: true })

    writeFileSync(
      join(repo, 'skills', 'host', 'SKILL.md'),
      '---\nname: host\ndependencies:\n  - mid\n  - ext-companion\n---\n',
    )
    writeFileSync(
      join(repo, 'skills', 'mid', 'SKILL.md'),
      '---\nname: mid\ndependencies:\n  - leaf\n---\n',
    )
    writeFileSync(
      join(repo, 'skills', 'leaf', 'SKILL.md'),
      '---\nname: leaf\n---\n',
    )

    assert.deepEqual(readSkillDependencies(join(repo, 'skills', 'host', 'SKILL.md')), [
      'mid',
      'ext-companion',
    ])
    const resolved = resolveTransitiveDependencies(repo, 'host')
    assert.deepEqual(resolved.inRepo, ['leaf', 'mid'])
    assert.deepEqual(resolved.external, ['ext-companion'])

    mkdirSync(join(installed, 'host'), { recursive: true })
    mkdirSync(join(installed, 'mid'), { recursive: true })
    writeFileSync(join(installed, 'host', 'SKILL.md'), '---\nname: host\n---\n')
    writeFileSync(join(installed, 'mid', 'SKILL.md'), '---\nname: mid\n---\n')

    const check = validateRepoDependencies(repo, installed, ['host'])
    assert.deepEqual(check.missingInRepo, [{ skill: 'host', missing: ['leaf'] }])
    assert.deepEqual(check.missingExternal, [{ skill: 'host', missing: ['ext-companion'] }])
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('skills-index documents disable-model-invocation column', () => {
  const index = read('docs/generated/skills-index.md')
  assert.match(index, /\| Skill \| 版本 \| 用户可唤起 \| 模型自动触发 \| 描述（含触发条件） \|/)
})
