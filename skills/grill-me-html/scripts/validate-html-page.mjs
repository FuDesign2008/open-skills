#!/usr/bin/env node
/**
 * Thin wrapper around html-page-discipline's shared validator for grill-me-html output pages.
 *
 * Keeps grill-me-html's historical programmatic API and mode semantics:
 *  - mode "round" (default): selected profile + #design-tree-context requirement
 *  - mode "ui": selected profile without the #design-tree-context requirement
 *  - profile "static" (default): shared static profile; profile "rich": shared rich profile
 *  - non-image <a> anchors keep legacy href-only checking (target="_blank" stays a prompt rule;
 *    content <img> wrappers in static profile always require target="_blank")
 *  - relative image hrefs on <a> tags wrapping <img> are accepted; when baseDir is known
 *    (always for validateHtmlFile), local image src and link targets must exist on disk
 *
 * Usage:
 *   node <skill-dir>/scripts/validate-html-page.mjs [--mode round|ui] [--profile static|rich] <file.html> [...]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  NON_ISSUE_KEY_PREFIXES,
  isNavigableHref,
  findBareIssueKeys,
  validateHtmlPageText,
} from "../../html-page-discipline/scripts/validate-html-page.mjs";

export { NON_ISSUE_KEY_PREFIXES, isNavigableHref, findBareIssueKeys };

export function validateHtmlText(html, { mode = "round", baseDir, profile = "static" } = {}) {
  const options = {
    profile,
    allowBase64: false,
    requireTargetBlank: false,
    allowRelativeImageHref: true,
    requireMain: true,
    requireTokens: true,
  };
  if (baseDir !== undefined) options.baseDir = baseDir;

  const issues = validateHtmlPageText(html, options);
  if (mode === "round" && html && html.trim() && !/id=["']design-tree-context["']/i.test(html)) {
    issues.push('Round page missing id="design-tree-context" section');
  }
  return issues;
}

export function validateHtmlFile(filePath, options = {}) {
  if (!fs.existsSync(filePath)) {
    return [`File not found: ${filePath}`];
  }
  const opts = { ...options };
  if (!Object.prototype.hasOwnProperty.call(opts, "baseDir")) {
    opts.baseDir = path.dirname(path.resolve(filePath));
  }
  return validateHtmlText(fs.readFileSync(filePath, "utf8"), opts);
}

function main() {
  const args = process.argv.slice(2);
  let mode = "round";
  let profile = "static";
  const usage = "Usage: validate-html-page.mjs [--mode round|ui] [--profile static|rich] <file.html> [...]";
  const files = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--mode") {
      const value = args[i + 1];
      if (value !== "round" && value !== "ui") {
        console.error(usage);
        process.exit(2);
      }
      mode = value;
      i++;
    } else if (args[i] === "--profile") {
      const value = args[i + 1];
      if (value !== "static" && value !== "rich") {
        console.error(usage);
        process.exit(2);
      }
      profile = value;
      i++;
    } else if (args[i].startsWith("--")) {
      console.error(usage);
      process.exit(2);
    } else {
      files.push(args[i]);
    }
  }
  if (files.length === 0) {
    console.error(usage);
    process.exit(2);
  }
  let failed = 0;
  for (const f of files) {
    const issues = validateHtmlFile(path.resolve(f), { mode, profile });
    if (issues.length > 0) {
      failed++;
      console.error(`FAIL ${f}:`);
      for (const issue of issues) console.error(`  - ${issue}`);
    } else {
      console.log(`OK   ${f} (mode=${mode}, profile=${profile})`);
    }
  }
  if (failed > 0) process.exit(1);
}

const isCli = (() => {
  if (!process.argv[1]) return false;
  try {
    // Compare real paths so invocation through ~/.claude/skills symlink still runs main()
    return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
  }
})();
if (isCli) {
  main();
}
