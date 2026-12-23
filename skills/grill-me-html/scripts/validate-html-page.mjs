#!/usr/bin/env node
/**
 * Deterministic static-HTML contract validator for grill-me-html output pages.
 * Checks:
 *  - No <script> tags or inline on* event handlers (strictly static HTML)
 *  - Declares color-scheme: light dark and prefers-color-scheme: dark
 *  - Round mode includes #design-tree-context
 *  - Non-empty <main> body
 *
 * Usage:
 *   node skills/grill-me-html/scripts/validate-html-page.mjs --mode round <file.html>
 *   node skills/grill-me-html/scripts/validate-html-page.mjs --mode ui <file.html>
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function validateHtmlText(html, { mode = "round" } = {}) {
  const issues = [];
  if (!html || !html.trim()) {
    return ["HTML content is empty"];
  }
  if (/<script\b/i.test(html)) {
    issues.push("Contains <script> tag; grill-me-html pages must be strictly static HTML");
  }
  if (/\son[a-z]+\s*=/i.test(html)) {
    issues.push("Contains inline on* event handler; interactive controls are disallowed");
  }
  if (!/color-scheme\s*:\s*light\s+dark/i.test(html)) {
    issues.push("Missing 'color-scheme: light dark' declaration");
  }
  if (!/prefers-color-scheme\s*:\s*dark/i.test(html)) {
    issues.push("Missing '@media (prefers-color-scheme: dark)' token overrides");
  }
  if (!/<main\b[^>]*>[\s\S]*?\S[\s\S]*?<\/main>/i.test(html)) {
    issues.push("Missing non-empty <main> element");
  }
  if (mode === "round" && !/id=["']design-tree-context["']/i.test(html)) {
    issues.push("Round page missing id=\"design-tree-context\" section");
  }
  return issues;
}

export function validateHtmlFile(filePath, options = {}) {
  if (!fs.existsSync(filePath)) {
    return [`File not found: ${filePath}`];
  }
  return validateHtmlText(fs.readFileSync(filePath, "utf8"), options);
}

function main() {
  const args = process.argv.slice(2);
  let mode = "round";
  const files = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--mode" && args[i + 1]) {
      mode = args[++i];
    } else if (!args[i].startsWith("--")) {
      files.push(args[i]);
    }
  }
  if (files.length === 0) {
    console.error("Usage: validate-html-page.mjs [--mode round|ui] <file.html> [...]");
    process.exit(2);
  }
  let failed = 0;
  for (const f of files) {
    const issues = validateHtmlFile(path.resolve(f), { mode });
    if (issues.length > 0) {
      failed++;
      console.error(`FAIL ${f}:`);
      for (const issue of issues) console.error(`  - ${issue}`);
    } else {
      console.log(`OK   ${f} (${mode})`);
    }
  }
  if (failed > 0) process.exit(1);
}

const isCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  main();
}
