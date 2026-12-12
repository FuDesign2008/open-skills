import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  extractBacktickIds,
  parseCompanionDoc,
  parseSkillFrontmatter,
  checkPreferConsistency,
  lintPreferCompanion,
} from "./lint-prefer-companion.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const FIXTURE_DOC = `# Companion

## 允许列表（与安装脚本一致）

### Superpowers（14）

\`brainstorming\`, \`test-driven-development\`, \`verification-before-completion\`, \`finishing-a-development-branch\`, \`using-git-worktrees\`, \`systematic-debugging\`, \`writing-plans\`, \`executing-plans\`, \`subagent-driven-development\`

### Matt Pocock — engineering（20）

\`code-review\`, \`tdd\`

### Matt Pocock — productivity（7）

\`grilling\`

## Prefer 表（Superpowers 优先）

### Strong（强烈 Prefer 伴生；尚未 thin-wrap）

| 本仓 | Prefer 伴生 |
|------|-------------|
| \`orphan-strong\` | \`writing-plans\` |

### Wired（已接线薄封装 / 硬依赖）

| 本仓 | Prefer 伴生 |
|------|-------------|
| \`thin-host\` | \`test-driven-development\`（硬依赖） |
| \`wired-missing-dep\` | \`brainstorming\` |

### Complementary（互补重叠）

| 本仓 | Prefer 伴生 |
|------|-------------|
| \`soft-skill\` | \`using-git-worktrees\` |
| \`no-companion-section\` | \`systematic-debugging\` |
`;

test("extractBacktickIds pulls kebab ids", () => {
  assert.deepEqual(
    extractBacktickIds("`a`, `b-c`（note） and `writing-plans`"),
    ["a", "b-c", "writing-plans"]
  );
});

test("parseCompanionDoc reads allowlists and Prefer tiers", () => {
  const parsed = parseCompanionDoc(FIXTURE_DOC);
  assert.ok(parsed.allowlist.has("test-driven-development"));
  assert.ok(parsed.allowlist.has("grilling"));
  assert.ok(parsed.allowlist.has("code-review"));
  assert.equal(parsed.prefer.wired.length, 2);
  assert.deepEqual(parsed.prefer.wired[0], {
    skill: "thin-host",
    companion: "test-driven-development",
  });
  assert.equal(parsed.prefer.strong.length, 1);
  assert.equal(parsed.prefer.complementary.length, 2);
});

test("parseSkillFrontmatter reads dependencies and Companion heading", () => {
  const md = `---
name: thin-host
dependencies:
  - test-driven-development
  - other-in-repo
---

# Title

## Companion

Prefer companion.
`;
  const s = parseSkillFrontmatter(md);
  assert.deepEqual(s.dependencies, ["test-driven-development", "other-in-repo"]);
  assert.equal(s.hasCompanionSection, true);
});

test("Wired row without matching dependency fails", () => {
  const parsed = parseCompanionDoc(FIXTURE_DOC);
  const skills = {
    "thin-host": {
      dependencies: ["test-driven-development"],
      hasCompanionSection: true,
    },
    "wired-missing-dep": {
      dependencies: [],
      hasCompanionSection: true,
    },
    "soft-skill": { dependencies: [], hasCompanionSection: true },
    "no-companion-section": { dependencies: [], hasCompanionSection: false },
    "orphan-strong": { dependencies: [], hasCompanionSection: true },
  };
  const { errors } = checkPreferConsistency(parsed, skills);
  assert.ok(
    errors.some((e) => e.includes("wired-missing-dep") && e.includes("brainstorming"))
  );
});

test("Strong Prefer-only that is also Wired fails", () => {
  const doc = FIXTURE_DOC.replace(
    "| `orphan-strong` | `writing-plans` |",
    "| `thin-host` | `test-driven-development` |"
  );
  const parsed = parseCompanionDoc(doc);
  const skills = {
    "thin-host": {
      dependencies: ["test-driven-development"],
      hasCompanionSection: true,
    },
    "wired-missing-dep": {
      dependencies: ["brainstorming"],
      hasCompanionSection: true,
    },
    "soft-skill": { dependencies: [], hasCompanionSection: true },
    "no-companion-section": { dependencies: [], hasCompanionSection: true },
  };
  const { errors } = checkPreferConsistency(parsed, skills);
  assert.ok(errors.some((e) => /strong/i.test(e) && e.includes("thin-host")));
});

test("Strong Prefer-only missing skill fails", () => {
  const parsed = parseCompanionDoc(FIXTURE_DOC);
  const skills = {
    "thin-host": {
      dependencies: ["test-driven-development"],
      hasCompanionSection: true,
    },
    "wired-missing-dep": {
      dependencies: ["brainstorming"],
      hasCompanionSection: true,
    },
    "soft-skill": { dependencies: [], hasCompanionSection: true },
    "no-companion-section": { dependencies: [], hasCompanionSection: true },
  };
  const { errors } = checkPreferConsistency(parsed, skills);
  assert.ok(errors.some((e) => e.includes("orphan-strong") && /missing|not found/i.test(e)));
});

test("Companion hard-dep absent from Prefer tables fails", () => {
  const parsed = parseCompanionDoc(FIXTURE_DOC);
  const skills = {
    "thin-host": {
      dependencies: ["test-driven-development"],
      hasCompanionSection: true,
    },
    "wired-missing-dep": {
      dependencies: ["brainstorming"],
      hasCompanionSection: true,
    },
    "soft-skill": { dependencies: [], hasCompanionSection: true },
    "no-companion-section": { dependencies: [], hasCompanionSection: true },
    "orphan-strong": { dependencies: [], hasCompanionSection: true },
    "sneaky": {
      dependencies: ["tdd"],
      hasCompanionSection: true,
    },
  };
  const { errors } = checkPreferConsistency(parsed, skills);
  assert.ok(errors.some((e) => e.includes("sneaky") && e.includes("tdd")));
});

test("Complementary without hard-dep passes; missing Companion section fails", () => {
  const parsed = parseCompanionDoc(FIXTURE_DOC);
  const skills = {
    "thin-host": {
      dependencies: ["test-driven-development"],
      hasCompanionSection: true,
    },
    "wired-missing-dep": {
      dependencies: ["brainstorming"],
      hasCompanionSection: true,
    },
    "soft-skill": { dependencies: [], hasCompanionSection: true },
    "no-companion-section": { dependencies: [], hasCompanionSection: false },
    "orphan-strong": { dependencies: [], hasCompanionSection: true },
  };
  const { errors } = checkPreferConsistency(parsed, skills);
  assert.ok(!errors.some((e) => e.includes("soft-skill") && /dependencies/i.test(e)));
  assert.ok(
    errors.some(
      (e) => e.includes("no-companion-section") && /Companion/i.test(e)
    )
  );
});

test("repo tip lintPreferCompanion exits clean when tree is consistent", () => {
  const result = lintPreferCompanion(root);
  assert.equal(result.errors.length, 0, result.errors.join("\n"));
});
