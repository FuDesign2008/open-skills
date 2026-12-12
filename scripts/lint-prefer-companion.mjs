#!/usr/bin/env node
/**
 * Prefer-companion consistency lint.
 * SoT: docs/COMPANION_SKILLS.md Prefer tables vs skills/<name>/SKILL.md
 * dependencies + Companion sections.
 *
 * Run: node scripts/lint-prefer-companion.mjs
 *      npm run lint:prefer-companion
 */

import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.join(__dirname, "..");

/** @param {string} text */
export function extractBacktickIds(text) {
  const ids = [];
  const re = /`([a-z0-9][a-z0-9-]*)`/gi;
  let m;
  while ((m = re.exec(text))) {
    ids.push(m[1]);
  }
  return ids;
}

/**
 * Extract markdown pipe-table rows as skill→companion pairs (cartesian).
 * Companion-cell backticks that are not in the companion allowlist (narrative
 * in-repo references) are ignored; if none match, the first backtick id wins.
 * @param {string} sectionBody
 * @param {Set<string>} [allowlist]
 * @returns {{ skill: string, companion: string }[]}
 */
function parsePreferTablePairs(sectionBody, allowlist) {
  const pairs = [];
  for (const raw of sectionBody.split("\n")) {
    const line = raw.trim();
    if (!line.startsWith("|")) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length < 2) continue;
    if (cells[0] === "本仓" || /prefer/i.test(cells[0])) continue;
    if (/^[-:]+$/.test(cells[0].replace(/\s/g, ""))) continue;

    const left = extractBacktickIds(cells[0]);
    const rightRaw = extractBacktickIds(cells[1]);
    const right =
      allowlist && allowlist.size > 0
        ? rightRaw.filter((id) => allowlist.has(id))
        : rightRaw;
    const companions = right.length > 0 ? right : rightRaw.slice(0, 1);
    for (const skill of left) {
      for (const companion of companions) {
        pairs.push({ skill, companion });
      }
    }
  }
  return pairs;
}

/**
 * Slice body after a ### heading until the next ### or ## heading.
 * @param {string} md
 * @param {RegExp} headingRe  // matched against full line
 */
function sliceSection(md, headingRe) {
  const lines = md.split("\n");
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (headingRe.test(lines[i].trim())) {
      start = i + 1;
      break;
    }
  }
  if (start < 0) return "";
  const body = [];
  for (let i = start; i < lines.length; i++) {
    const t = lines[i].trim();
    if (/^#{2,3}\s/.test(t)) break;
    body.push(lines[i]);
  }
  return body.join("\n");
}

/**
 * @param {string} md
 * @returns {{ allowlist: Set<string>, prefer: { strong: object[], wired: object[], complementary: object[] } }}
 */
export function parseCompanionDoc(md) {
  const allowlist = new Set();

  // Allowlist sections: collect backtick ids under Superpowers / Matt headings
  // until Prefer 表
  const preferIdx = md.search(/^## Prefer/m);
  const allowPart = preferIdx >= 0 ? md.slice(0, preferIdx) : md;
  for (const name of extractBacktickIds(allowPart)) {
    // Only collect from allowlist-ish regions: after "## 允许列表" if present
    allowlist.add(name);
  }

  // Narrow allowlist: prefer the 允许列表 section when present
  const allowSectionMatch = md.match(
    /## 允许列表[\s\S]*?(?=^## Prefer|^## 软碰撞|^## 相关文档)/m
  );
  if (allowSectionMatch) {
    allowlist.clear();
    for (const name of extractBacktickIds(allowSectionMatch[0])) {
      allowlist.add(name);
    }
  }

  const strong = parsePreferTablePairs(
    sliceSection(md, /^### Strong\b/),
    allowlist
  );
  const wired = parsePreferTablePairs(
    sliceSection(md, /^### Wired\b/),
    allowlist
  );
  const complementary = parsePreferTablePairs(
    sliceSection(md, /^### Complementary\b/),
    allowlist
  );

  return {
    allowlist,
    prefer: { strong, wired, complementary },
  };
}

/**
 * @param {string} content
 * @returns {{ dependencies: string[], hasCompanionSection: boolean }}
 */
export function parseSkillFrontmatter(content) {
  const fm = content.match(/^---\n([\s\S]*?)\n---/);
  const dependencies = [];
  if (fm) {
    const lines = fm[1].split("\n");
    const start = lines.findIndex((l) => l.startsWith("dependencies:"));
    if (start !== -1) {
      const first = lines[start].slice("dependencies:".length).trim();
      if (first === "[]") {
        // empty
      } else if (first.startsWith("[") && first.endsWith("]")) {
        for (const id of extractBacktickIds(first.replace(/'/g, "`").replace(/"/g, "`"))) {
          dependencies.push(id);
        }
        // also unquoted yaml inline [a, b]
        const inner = first.slice(1, -1);
        for (const part of inner.split(",")) {
          const t = part.trim().replace(/^["']|["']$/g, "");
          if (t && !dependencies.includes(t)) dependencies.push(t);
        }
      } else {
        for (let i = start + 1; i < lines.length; i++) {
          if (/^[A-Za-z][\w-]*:/.test(lines[i])) break;
          const m = lines[i].match(/^\s*-\s+(.+)$/);
          if (m) {
            const t = m[1].trim().replace(/^["']|["']$/g, "");
            if (t) dependencies.push(t);
          }
        }
      }
    }
  }
  const hasCompanionSection = /^## Companion\s*$/m.test(content);
  return { dependencies, hasCompanionSection };
}

/**
 * @param {string} skillsDir
 */
export function loadSkillsMap(skillsDir) {
  /** @type {Record<string, { dependencies: string[], hasCompanionSection: boolean }>} */
  const map = {};
  if (!fs.existsSync(skillsDir)) return map;
  for (const ent of fs.readdirSync(skillsDir, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const skillPath = path.join(skillsDir, ent.name, "SKILL.md");
    if (!fs.existsSync(skillPath)) continue;
    map[ent.name] = parseSkillFrontmatter(fs.readFileSync(skillPath, "utf8"));
  }
  return map;
}

/**
 * @param {{ allowlist: Set<string>, prefer: { strong: {skill:string,companion:string}[], wired: {skill:string,companion:string}[], complementary: {skill:string,companion:string}[] } }} parsed
 * @param {Record<string, { dependencies: string[], hasCompanionSection: boolean }>} skills
 */
export function checkPreferConsistency(parsed, skills) {
  const errors = [];
  const warnings = [];
  const { prefer, allowlist } = parsed;

  const pairKey = (s, c) => `${s}\u0000${c}`;
  const wiredSet = new Set(prefer.wired.map((p) => pairKey(p.skill, p.companion)));
  const allPrefer = new Set(
    [...prefer.strong, ...prefer.wired, ...prefer.complementary].map((p) =>
      pairKey(p.skill, p.companion)
    )
  );

  for (const { skill, companion } of prefer.wired) {
    const meta = skills[skill];
    if (!meta) {
      errors.push(
        `Wired: skill "${skill}" not found under skills/ (companion ${companion})`
      );
      continue;
    }
    if (!meta.dependencies.includes(companion)) {
      errors.push(
        `Wired: "${skill}" Prefer companion \`${companion}\` missing from frontmatter dependencies`
      );
    }
  }

  for (const { skill, companion } of prefer.strong) {
    if (!skills[skill]) {
      errors.push(
        `Strong Prefer-only: skill "${skill}" missing / not found (companion ${companion})`
      );
      continue;
    }
    if (wiredSet.has(pairKey(skill, companion))) {
      errors.push(
        `Strong Prefer-only: "${skill}" → \`${companion}\` is also Wired (must not be Prefer-only Strong)`
      );
    }
  }

  const complementarySkills = new Set(prefer.complementary.map((p) => p.skill));
  for (const skill of complementarySkills) {
    const meta = skills[skill];
    if (!meta) {
      errors.push(
        `Complementary: skill "${skill}" not found under skills/`
      );
      continue;
    }
    if (!meta.hasCompanionSection) {
      errors.push(
        `Complementary: "${skill}" lacks a ## Companion section`
      );
    }
  }

  for (const [skill, meta] of Object.entries(skills)) {
    for (const dep of meta.dependencies) {
      if (!allowlist.has(dep)) continue;
      if (!allPrefer.has(pairKey(skill, dep))) {
        errors.push(
          `Hard-dep: "${skill}" depends on companion \`${dep}\` but Prefer tables (Wired/Strong/Complementary) omit that mapping`
        );
      }
    }
  }

  return { errors, warnings };
}

/**
 * @param {string} [root]
 */
export function lintPreferCompanion(root = DEFAULT_ROOT) {
  const docPath = path.join(root, "docs", "COMPANION_SKILLS.md");
  const skillsDir = path.join(root, "skills");
  if (!fs.existsSync(docPath)) {
    return {
      errors: [`Missing Prefer SoT: ${docPath}`],
      warnings: [],
    };
  }
  const parsed = parseCompanionDoc(fs.readFileSync(docPath, "utf8"));
  const skills = loadSkillsMap(skillsDir);
  return checkPreferConsistency(parsed, skills);
}

function main() {
  const root = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_ROOT;
  const { errors, warnings } = lintPreferCompanion(root);
  for (const w of warnings) console.warn(`WARN  ${w}`);
  for (const e of errors) console.error(`ERROR ${e}`);
  const wiredCount = (() => {
    try {
      return parseCompanionDoc(
        fs.readFileSync(path.join(root, "docs", "COMPANION_SKILLS.md"), "utf8")
      ).prefer.wired.length;
    } catch {
      return "?";
    }
  })();
  console.log(
    `Prefer-companion lint: ${errors.length} error(s), ${warnings.length} warning(s) (wired pairs checked: ${wiredCount})`
  );
  process.exit(errors.length > 0 ? 1 : 0);
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  main();
}
