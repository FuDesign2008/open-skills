#!/usr/bin/env node
/**
 * 校验 skills 各子目录下 SKILL.md frontmatter 的 description 长度与触发配置一致性。
 * - 硬上限 1024 字符（Agent Skills 规范，超限退出码 1）
 * - 软目标：模型自动触发（disable-model-invocation !== true）≤500 字符；显式调用（disable-model-invocation: true）≤950 字符
 * - 硬规则：禁止同时声明 user-invocable: false 与 disable-model-invocation: true（不可达死 skill）
 * 运行：node scripts/lint-skill-description.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const skillsDir = path.join(root, "skills");

const HARD_LIMIT = 1024;
const MODEL_INVOKED_SOFT_TARGET = 500;
const EXPLICIT_ONLY_SOFT_TARGET = 950;

function parseFrontmatter(content, file) {
  const m = content.match(/^---\n([\s\S]*?)\n---/);
  if (!m) throw new Error(`${file}: 缺少 YAML frontmatter`);
  const fm = m[1];
  const lines = fm.split("\n");
  const start = lines.findIndex((l) => l.startsWith("description:"));
  if (start === -1) throw new Error(`${file}: frontmatter 缺少 description 字段`);
  const parts = [lines[start].slice("description:".length)];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^[A-Za-z][\w-]*:/.test(lines[i])) break;
    parts.push(lines[i]);
  }
  let desc = parts.map((l) => l.trim()).join(" ").trim();
  if (
    (desc.startsWith('"') && desc.endsWith('"')) ||
    (desc.startsWith("'") && desc.endsWith("'"))
  ) {
    desc = desc.slice(1, -1);
  }
  const userInvocableFalse = /^user-invocable:\s*false\s*$/m.test(fm);
  const disableModelInvocation = /^disable-model-invocation:\s*true\s*$/m.test(fm);
  return { desc, userInvocableFalse, disableModelInvocation };
}

const entries = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => path.join(skillsDir, d.name, "SKILL.md"))
  .filter((p) => fs.existsSync(p))
  .sort();

let errors = 0;
let warnings = 0;
let modelInvokedCount = 0;
let explicitOnlyCount = 0;
let modelInvokedDescChars = 0;

for (const file of entries) {
  const name = path.basename(path.dirname(file));
  let parsed;
  try {
    parsed = parseFrontmatter(fs.readFileSync(file, "utf8"), file);
  } catch (e) {
    console.error(`ERROR ${name}: ${e.message}`);
    errors++;
    continue;
  }

  const { desc, userInvocableFalse, disableModelInvocation } = parsed;
  if (userInvocableFalse && disableModelInvocation) {
    console.error(
      `ERROR ${name}: 同时设置了 user-invocable: false 与 disable-model-invocation: true，导致 skill 不可达`
    );
    errors++;
  }

  const len = [...desc].length;
  if (disableModelInvocation) {
    explicitOnlyCount++;
  } else {
    modelInvokedCount++;
    modelInvokedDescChars += len;
  }

  const softTarget = disableModelInvocation
    ? EXPLICIT_ONLY_SOFT_TARGET
    : MODEL_INVOKED_SOFT_TARGET;

  if (len > HARD_LIMIT) {
    console.error(
      `ERROR ${name}: description ${len} 字符，超过硬上限 ${HARD_LIMIT}`
    );
    errors++;
  } else if (len > softTarget) {
    console.warn(
      `WARN  ${name}: description ${len} 字符，超过软目标 ${softTarget}（硬上限 ${HARD_LIMIT}）`
    );
    warnings++;
  }
}

console.log(
  `Checked ${entries.length} skills (${modelInvokedCount} model-invoked, ${explicitOnlyCount} explicit-only; always-loaded description budget: ${modelInvokedDescChars} chars): ${errors} error(s), ${warnings} warning(s) (hard limit ${HARD_LIMIT}, soft targets: model-invoked ${MODEL_INVOKED_SOFT_TARGET} / explicit-only ${EXPLICIT_ONLY_SOFT_TARGET})`
);
if (errors > 0) {
  console.error(
    "请修复上述错误：压缩超限 description，且不要对 user-invocable: false 的 skill 设置 disable-model-invocation: true。"
  );
  process.exit(1);
}
