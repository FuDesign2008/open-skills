#!/usr/bin/env node
/**
 * Pair-first Git conflict-marker scanner for git-conflict-resolve.
 *
 * Verdict (aligned with git-release-finish Phase 0):
 *   - Real residue: line matches `^<{7,} `, `^>{7,} `, or `^\|{7,} `
 *   - Pure `^={7,}$` lines without any `<`, `>`, or `|` marker are pair-first false positives (clean).
 *
 * Usage:
 *   node check-conflict-markers.mjs --files <file1> [file2 ...]
 *   node check-conflict-markers.mjs --staged
 *   node check-conflict-markers.mjs --tracked
 */

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const MARKER_RE = /^(?:<{7,} |>{7,} |\|{7,} )/
const EQ_RE = /^={7,}$/

export function scanTextForMarkers(text) {
  const lines = String(text ?? '').split(/\r?\n/)
  const markerLines = []
  const eqLines = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (MARKER_RE.test(line)) markerLines.push(i + 1)
    else if (EQ_RE.test(line)) eqLines.push(i + 1)
  }
  return {
    hasResidue: markerLines.length > 0,
    markerLines,
    pureEqualsOnly: markerLines.length === 0 && eqLines.length > 0,
    eqLines,
  }
}

export function scanFiles(files) {
  const results = []
  for (const file of files) {
    if (!existsSync(file)) continue
    const text = readFileSync(file, 'utf8')
    results.push({ file, ...scanTextForMarkers(text) })
  }
  return results
}

function getStagedFiles() {
  const out = execFileSync('git', ['diff', '--cached', '--name-only'], {
    encoding: 'utf8',
  })
  return out
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function getTrackedFiles() {
  const out = execFileSync('git', ['ls-files', '-z'], {
    encoding: 'utf8',
  })
  return out.split('\0').filter(Boolean)
}

function main(argv = process.argv.slice(2)) {
  let files = []
  if (argv[0] === '--staged') {
    files = getStagedFiles()
  } else if (argv[0] === '--tracked') {
    files = getTrackedFiles()
  } else if (argv[0] === '--files') {
    files = argv.slice(1).filter(Boolean)
  } else {
    console.error('Usage: node check-conflict-markers.mjs --staged | --tracked | --files <file...>')
    process.exit(2)
  }

  const results = scanFiles(files)
  let failed = false
  for (const r of results) {
    if (r.hasResidue) {
      failed = true
      console.error(`FAIL ${r.file}: conflict markers on line(s) ${r.markerLines.join(', ')}`)
    } else if (r.pureEqualsOnly) {
      console.log(`INFO ${r.file}: pure '=' line(s) only (pair-first false positive, clean)`)
    } else {
      console.log(`OK   ${r.file}`)
    }
  }
  process.exit(failed ? 1 : 0)
}

const isMain =
  Boolean(process.argv[1]) &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) main()
