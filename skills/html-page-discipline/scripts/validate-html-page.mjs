#!/usr/bin/env node
/**
 * Zero-dependency, read-only HTML-native page validator for html-page-discipline.
 *
 * Checks (options):
 *  - Real navigable href on every <a> (http(s)://, file://, or relative image link when
 *    allowRelativeImageHref wraps an <img>); http(s) links carry target="_blank" when
 *    requireTargetBlank is enabled
 *  - Visible body text has no unlinked issue-like keys outside <a>, <code>, <pre>, <head>,
 *    <style>, comments, or exact-token class="unlinked-ref" elements
 *  - color-scheme: light dark and prefers-color-scheme: dark (requireTokens)
 *  - Non-empty <main> (requireMain)
 *  - No inline on* event handlers; <script> allowed only in profile "rich"
 *  - Image src priority hygiene (no file:// src, base64 data: only with allowBase64, relative
 *    files exist when baseDir is provided)
 *  - Image click-to-zoom by profile:
 *      static: each content <img> wrapped in <a href="..." target="_blank"> to http(s) or existing relative file
 *      rich:   content images inside <main> and page includes #hpd-lightbox lightbox snippet
 *
 * Usage:
 *   node validate-html-page.mjs <file.html> [...] [--profile static|rich] [--allow-base64]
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
// truncates a tag, skips HTML comments and declarations, and treats <style>/<script> bodies
// as raw text rather than markup or visible text.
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

function isExistingFile(p) {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

function isRelativePath(value) {
  if (typeof value !== "string") return false;
  const v = value.trim();
  if (!v || v.startsWith("#") || v.startsWith("?") || v.startsWith("//")) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(v)) return false;
  return v.split("#")[0].split("?")[0].trim().length > 0;
}

function resolveLocalFile(baseDir, urlPath) {
  let clean = String(urlPath).trim().split("#")[0].split("?")[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // Keep undecoded path when percent-encoding is malformed.
  }
  return path.resolve(baseDir, clean);
}

function analyzeMarkup(tokens) {
  const stack = [];
  const anchors = [];
  const images = [];
  let hasMain = false;
  let mainHasContent = false;
  let hasLightboxMarker = false;

  const closeElement = (tagName) => {
    for (let k = stack.length - 1; k >= 0; k--) {
      if (stack[k].name === tagName) {
        stack.length = k;
        return;
      }
    }
  };

  for (const tok of tokens) {
    if (tok.type === "text") {
      const top = stack[stack.length - 1];
      if (top && top.inMain && tok.value.trim()) mainHasContent = true;
      continue;
    }
    if (tok.type === "close") {
      closeElement(tok.name);
      continue;
    }

    const attrs = parseAttributes(tok.attrText);
    const isLightboxRoot = attrs.get("id") === "hpd-lightbox";
    if (tok.name === "main") hasMain = true;
    if (isLightboxRoot) hasLightboxMarker = true;

    if (tok.name === "a" && !tok.selfClosing) {
      closeElement("a");
    }
    const parent = stack.length > 0 ? stack[stack.length - 1] : null;
    const inMain = tok.name === "main" || (parent ? parent.inMain : false);
    const inLightbox = isLightboxRoot || (parent ? parent.inLightbox : false);

    if (inMain && tok.name !== "main" && tok.name !== "style" && tok.name !== "script") {
      mainHasContent = true;
    }

    if (tok.name === "img") {
      let anchorFrame = null;
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].name === "a") {
          anchorFrame = stack[k];
          break;
        }
      }
      if (anchorFrame) anchorFrame.hasImg = true;
      images.push({
        src: attrs.has("src") ? attrs.get("src") : null,
        raw: tok.raw,
        noZoom: attrs.has("data-no-zoom"),
        inMain,
        inLightbox,
        hasAnchor: Boolean(anchorFrame),
        anchorHref: anchorFrame ? anchorFrame.href : null,
        anchorTarget: anchorFrame ? anchorFrame.target : null,
      });
    }

    const frame = {
      name: tok.name,
      inMain,
      inLightbox,
      href: attrs.has("href") ? attrs.get("href") : null,
      target: attrs.has("target") ? attrs.get("target") : null,
      raw: tok.raw,
      hasImg: false,
    };
    if (tok.name === "a") anchors.push(frame);
    if (!tok.selfClosing && !VOID_TAGS.has(tok.name)) {
      stack.push(frame);
    }
  }

  return { anchors, images, hasMain, mainHasContent, hasLightboxMarker };
}

export function validateHtmlPageText(html, options = {}) {
  const {
    profile = "static",
    allowBase64 = false,
    baseDir = undefined,
    requireTargetBlank = true,
    allowRelativeImageHref = true,
    requireMain = true,
    requireTokens = true,
  } = options || {};

  if (profile !== "static" && profile !== "rich") {
    return [`Invalid profile "${profile}"; expected "static" or "rich"`];
  }
  if (!html || !html.trim()) {
    return ["HTML content is empty"];
  }

  const issues = [];
  const hasBaseDir = baseDir !== undefined && baseDir !== null;

  const tokens = tokenizeHtml(html);
  if (profile === "static" && tokens.some((t) => t.type === "open" && t.name === "script")) {
    issues.push('Contains <script> tag; profile "static" requires script-free HTML (use --profile rich for the lightbox snippet)');
  }
  if (/\son[a-z]+\s*=/i.test(html)) {
    issues.push("Contains inline on* event handler; use addEventListener in rich pages or script-free markup instead");
  }

  if (requireTokens) {
    if (!/color-scheme\s*:\s*light\s+dark/i.test(html)) {
      issues.push("Missing 'color-scheme: light dark' declaration");
    }
    if (!/prefers-color-scheme\s*:\s*dark/i.test(html)) {
      issues.push("Missing '@media (prefers-color-scheme: dark)' token overrides");
    }
  }

  const { anchors, images, hasMain, mainHasContent, hasLightboxMarker } = analyzeMarkup(tokens);

  if (requireMain && (!hasMain || !mainHasContent)) {
    issues.push("Missing non-empty <main> element");
  }

  const badHrefs = [];
  const missingTargets = [];
  const missingAnchorFiles = [];
  for (const a of anchors) {
    const href = a.href;
    const trimmed = typeof href === "string" ? href.trim() : "";
    const navigable = isNavigableHref(href);
    const relativeImgOk = allowRelativeImageHref && a.hasImg && isRelativePath(href);
    if (!navigable && !relativeImgOk) {
      const label = href === null ? a.raw.slice(0, 80) : `href="${href}"`;
      badHrefs.push(label);
      continue;
    }
    if (relativeImgOk && !navigable && hasBaseDir) {
      const targetPath = resolveLocalFile(baseDir, trimmed);
      if (!isExistingFile(targetPath)) missingAnchorFiles.push(targetPath);
    }
    if (requireTargetBlank && /^https?:\/\//i.test(trimmed)) {
      const target = typeof a.target === "string" ? a.target.trim().toLowerCase() : "";
      if (target !== "_blank") missingTargets.push(`href="${trimmed}"`);
    }
  }
  if (badHrefs.length > 0) {
    issues.push(
      `Anchor tags must have a non-empty http(s):// or file:// href attribute (no data-href, empty, or #fragment placeholders): ${badHrefs.slice(0, 5).join(", ")}`,
    );
  }
  if (missingTargets.length > 0) {
    issues.push(
      `External http(s) anchor(s) must use target="_blank": ${missingTargets.slice(0, 5).join(", ")}`,
    );
  }
  if (missingAnchorFiles.length > 0) {
    issues.push(
      `Anchor image href target file(s) not found on disk: ${[...new Set(missingAnchorFiles)].slice(0, 5).join(", ")}`,
    );
  }

  const bareKeys = findBareIssueKeys(html);
  if (bareKeys.length > 0) {
    issues.push(
      `Unlinked issue-like reference(s) in body text: ${bareKeys.slice(0, 10).join(", ")} (wrap in <a href="..."> or <span class="unlinked-ref"> when no URL can be resolved)`,
    );
  }

  let contentImageCount = 0;
  for (const img of images) {
    // The lightbox overlay's own preview <img> lives inside #hpd-lightbox and gets its
    // src assigned dynamically at click time; it is never a content image.
    if (img.inLightbox) continue;
    const srcTrim = typeof img.src === "string" ? img.src.trim() : "";
    if (!srcTrim) {
      issues.push(`Image missing non-empty src attribute: ${img.raw.slice(0, 80)}`);
      continue;
    }
    const isFileScheme = /^file:/i.test(srcTrim);
    const isData = /^data:/i.test(srcTrim);
    const isHttp = /^https?:\/\//i.test(srcTrim);
    if (isFileScheme) {
      issues.push(`Local img must use relative path, not file:// URL: ${srcTrim.slice(0, 120)}`);
    } else if (isData) {
      if (!allowBase64) {
        issues.push(
          `Image uses base64 data: src (use a relative file path, or pass allowBase64 for standalone single-file distribution): ${img.raw.slice(0, 60)}`,
        );
      }
    } else if (!isHttp && !srcTrim.startsWith("//")) {
      if (!isRelativePath(srcTrim)) {
        issues.push(`Image src must be a relative file path or http(s) URL (fragment/query-only values are not image files): ${srcTrim.slice(0, 120)}`);
      } else if (hasBaseDir) {
        const p = resolveLocalFile(baseDir, srcTrim);
        if (!isExistingFile(p)) {
          issues.push(`Image src file does not exist: ${p}`);
        }
      }
    }

    const isContentImage = !img.noZoom && !img.inLightbox;
    if (!isContentImage) continue;
    contentImageCount++;

    if (profile === "static") {
      if (isData) {
        issues.push("Static profile cannot zoom base64 data: images via <a href> (save to a relative image file instead)");
      }
      if (!img.hasAnchor) {
        issues.push(
          `Static profile content image must be wrapped in <a href="..." target="_blank" rel="noopener noreferrer">: src="${srcTrim}"`,
        );
      } else {
        const aHref = typeof img.anchorHref === "string" ? img.anchorHref.trim() : "";
        const validTarget = (isNavigableHref(aHref) && /^https?:\/\//i.test(aHref)) || isRelativePath(aHref);
        if (!validTarget) {
          issues.push(
            `Static profile image link href must be an http(s) URL or relative image path: href="${img.anchorHref || ""}"`,
          );
        } else if (isRelativePath(aHref) && hasBaseDir) {
          const p = resolveLocalFile(baseDir, aHref);
          if (!isExistingFile(p)) {
            issues.push(`Image link href target file does not exist: ${p}`);
          }
        }
        const aTarget = typeof img.anchorTarget === "string" ? img.anchorTarget.trim().toLowerCase() : "";
        if (aTarget !== "_blank") {
          issues.push(`Static profile image link must have target="_blank": src="${srcTrim}"`);
        }
      }
    } else if (profile === "rich") {
      if (!img.inMain || img.inLightbox) {
        issues.push(`Rich profile content image must be inside <main> and outside #hpd-lightbox: src="${srcTrim}"`);
      }
    }
  }

  if (profile === "rich" && contentImageCount > 0 && !hasLightboxMarker) {
    issues.push('Rich profile page with content images requires the lightbox snippet (id="hpd-lightbox") immediately before </body>');
  }

  return issues;
}

export function validateHtmlPageFile(filePath, options = {}) {
  if (!isExistingFile(filePath)) {
    return [`File not found: ${filePath}`];
  }
  const opts = { ...options };
  if (!Object.prototype.hasOwnProperty.call(opts, "baseDir")) {
    opts.baseDir = path.dirname(path.resolve(filePath));
  }
  return validateHtmlPageText(fs.readFileSync(filePath, "utf8"), opts);
}

function printUsage() {
  console.error(
    "Usage: validate-html-page.mjs <file.html> [...] [--profile static|rich] [--allow-base64]",
  );
}

function main() {
  const args = process.argv.slice(2);
  let profile = "static";
  let allowBase64 = false;
  const files = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--profile") {
      const value = args[i + 1];
      if (!value || value.startsWith("--") || (value !== "static" && value !== "rich")) {
        printUsage();
        process.exit(2);
      }
      profile = value;
      i++;
    } else if (arg === "--allow-base64") {
      allowBase64 = true;
    } else if (arg.startsWith("-")) {
      printUsage();
      process.exit(2);
    } else {
      files.push(arg);
    }
  }

  if (files.length === 0) {
    printUsage();
    process.exit(2);
  }

  let failed = 0;
  for (const f of files) {
    const issues = validateHtmlPageFile(path.resolve(f), { profile, allowBase64 });
    if (issues.length > 0) {
      failed++;
      console.error(`FAIL ${f}:`);
      for (const issue of issues) console.error(`  - ${issue}`);
    } else {
      console.log(`OK   ${f} (${profile})`);
    }
  }
  if (failed > 0) process.exit(1);
}

const isCli = (() => {
  if (!process.argv[1]) return false;
  try {
    // Compare real paths so invocation through symlinked skill directories still runs main()
    return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
  }
})();
if (isCli) {
  main();
}
