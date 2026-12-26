#!/usr/bin/env node
/**
 * Deterministic static-HTML contract validator for grill-me-html output pages.
 * Checks:
 *  - No <script> tags or inline on* event handlers (strictly static HTML)
 *  - Declares color-scheme: light dark and prefers-color-scheme: dark
 *  - Round mode includes #design-tree-context
 *  - Non-empty <main> body
 *  - Every non-comment <a> has a navigable http(s):// or file:// href attribute (no data-href,
 *    empty, or #fragment placeholders)
 *  - Visible body text has no unlinked issue-like keys outside <a>, <code>, <pre>, <head>, <style>,
 *    or exact-token class="unlinked-ref" elements (common non-issue prefixes such as UTF-8 /
 *    HTTP-2 / SHA-256 are excluded; bare !<iid> is prompt-only)
 *
 * Usage:
 *   node skills/grill-me-html/scripts/validate-html-page.mjs --mode round <file.html>
 *   node skills/grill-me-html/scripts/validate-html-page.mjs --mode ui <file.html>
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const NON_ISSUE_KEY_PREFIXES = new Set([
  "UTF", "HTTP", "HTTPS", "SHA", "MD", "ISO", "RFC", "TLS", "SSL",
  "ASCII", "ECMA", "IEEE", "GB", "GBT", "IP", "TCP", "UDP", "SSH",
  "ES", "USB", "PCI", "HDMI",
]);

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);
const EXEMPT_TEXT_CONTAINERS = new Set(["a", "code", "pre", "head", "style"]);
const ATTR_NAME_CHAR = /[a-zA-Z0-9:-]/;
const ATTR_RE = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

export function isNavigableHref(href) {
  if (typeof href !== "string") return false;
  const trimmed = href.trim();
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.length > 0;
    }
    if (/^file:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      return url.protocol === "file:" && url.pathname.length > 1;
    }
    return false;
  } catch {
    return false;
  }
}

function parseAttributes(attrText) {
  const attrs = new Map();
  for (const match of attrText.matchAll(ATTR_RE)) {
    const key = match[1].toLowerCase();
    if (!attrs.has(key)) {
      attrs.set(key, match[2] ?? match[3] ?? match[4] ?? "");
    }
  }
  return attrs;
}

// Linear-time HTML tokenizer: tracks quotes inside tags so '>' in attribute values never
// truncates a tag, skips HTML comments and declarations, and avoids nested-quantifier regexes.
function tokenizeHtml(html) {
  const tokens = [];
  let i = 0;
  let lastTextStart = 0;
  const pushText = (end) => {
    if (end > lastTextStart) {
      tokens.push({ type: "text", value: html.slice(lastTextStart, end) });
    }
  };

  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) break;

    if (html.startsWith("<!--", lt)) {
      pushText(lt);
      const closeComment = html.indexOf("-->", lt + 4);
      i = closeComment === -1 ? html.length : closeComment + 3;
      lastTextStart = i;
      continue;
    }

    const nextChar = html[lt + 1] || "";
    if (nextChar === "!" || nextChar === "?") {
      pushText(lt);
      const closeDecl = html.indexOf(">", lt + 2);
      i = closeDecl === -1 ? html.length : closeDecl + 1;
      lastTextStart = i;
      continue;
    }

    let nameStart = lt + 1;
    let isClosing = false;
    if (nextChar === "/") {
      isClosing = true;
      nameStart = lt + 2;
    }
    if (!/[a-zA-Z]/.test(html[nameStart] || "")) {
      i = lt + 1;
      continue;
    }

    let nameEnd = nameStart + 1;
    while (nameEnd < html.length && ATTR_NAME_CHAR.test(html[nameEnd])) {
      nameEnd++;
    }
    const name = html.slice(nameStart, nameEnd).toLowerCase();

    let j = nameEnd;
    let quote = null;
    while (j < html.length) {
      const ch = html[j];
      if (quote !== null) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        break;
      }
      j++;
    }
    if (j >= html.length) {
      // Unclosed tag/quote to EOF: leave remainder in visible text (fail-closed).
      break;
    }

    pushText(lt);
    const raw = html.slice(lt, j + 1);
    const beforeBracket = raw.slice(0, -1).trimEnd();
    let selfClosing = false;
    if (beforeBracket.endsWith("/")) {
      const prevChar = beforeBracket[beforeBracket.length - 2] || "";
      selfClosing =
        nameEnd - lt === beforeBracket.length - 1 ||
        prevChar === '"' ||
        prevChar === "'" ||
        /\s/.test(prevChar);
    }
    const attrText = raw.slice(nameEnd - lt, raw.length - 1);
    tokens.push({ type: isClosing ? "close" : "open", name, raw, attrText, selfClosing });

    if (!isClosing && !selfClosing && (name === "style" || name === "script")) {
      // HTML5 raw-text elements: contents are not markup or visible text.
      const closeRawRe = new RegExp(`</${name}\\s*>`, "gi");
      closeRawRe.lastIndex = j + 1;
      const closeMatch = closeRawRe.exec(html);
      if (closeMatch) {
        tokens.push({ type: "close", name, raw: closeMatch[0], attrText: "", selfClosing: false });
        i = closeMatch.index + closeMatch[0].length;
      } else {
        i = html.length;
      }
      lastTextStart = i;
      continue;
    }

    i = j + 1;
    lastTextStart = i;
  }

  if (lastTextStart < html.length) {
    tokens.push({ type: "text", value: html.slice(lastTextStart) });
  }
  return tokens;
}

export function findBareIssueKeys(html) {
  const tokens = tokenizeHtml(html);
  const stack = [];
  const textParts = [];
  let exemptDepth = 0;

  const closeElement = (tagName) => {
    for (let k = stack.length - 1; k >= 0; k--) {
      if (stack[k].name === tagName) {
        for (let m = stack.length - 1; m >= k; m--) {
          if (stack[m].exempt) exemptDepth--;
        }
        stack.length = k;
        return;
      }
    }
  };

  for (const tok of tokens) {
    if (tok.type === "text") {
      if (exemptDepth === 0) textParts.push(tok.value);
      continue;
    }
    if (tok.type === "open") {
      if (tok.name === "a" && !tok.selfClosing) {
        // HTML5 active-formatting rule: a new <a> start tag implicitly closes an open <a>.
        closeElement("a");
      }
      const attrs = parseAttributes(tok.attrText);
      const classes = (attrs.get("class") || "").split(/\s+/).filter(Boolean);
      const isExempt =
        EXEMPT_TEXT_CONTAINERS.has(tok.name) || classes.includes("unlinked-ref");
      if (!tok.selfClosing && !VOID_TAGS.has(tok.name)) {
        stack.push({ name: tok.name, exempt: isExempt });
        if (isExempt) exemptDepth++;
      }
      continue;
    }
    closeElement(tok.name);
  }

  const text = textParts.join(" ");
  const found = new Set();
  for (const match of text.matchAll(/\b([A-Z][A-Z0-9]{1,})-(\d+)\b/g)) {
    if (!NON_ISSUE_KEY_PREFIXES.has(match[1])) {
      found.add(match[0]);
    }
  }
  return [...found];
}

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
    issues.push('Round page missing id="design-tree-context" section');
  }

  const tokens = tokenizeHtml(html);
  const badHrefs = [];
  for (const tok of tokens) {
    if (tok.type === "open" && tok.name === "a") {
      const attrs = parseAttributes(tok.attrText);
      const href = attrs.has("href") ? attrs.get("href") : null;
      if (!isNavigableHref(href)) {
        const label = href === null ? tok.raw.slice(0, 80) : `href="${href}"`;
        badHrefs.push(label);
      }
    }
  }
  if (badHrefs.length > 0) {
    issues.push(
      `Anchor tags must have a non-empty http(s):// or file:// href attribute (no data-href, empty, or #fragment placeholders): ${badHrefs.slice(0, 5).join(", ")}`,
    );
  }

  const bareKeys = findBareIssueKeys(html);
  if (bareKeys.length > 0) {
    issues.push(
      `Unlinked issue-like reference(s) in body text: ${bareKeys.slice(0, 10).join(", ")} (wrap in <a href="..."> or <span class="unlinked-ref"> when no URL can be resolved)`,
    );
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
