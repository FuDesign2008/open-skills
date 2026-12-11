#!/usr/bin/env node
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const CJK = /[㐀-䶿一-鿿]/u;
const LATIN_OR_DIGIT = /[A-Za-z0-9]/u;

/**
 * Count a sentence under the skill's budget rule:
 * one CJK character = 1, one contiguous Latin/digit run = 1,
 * punctuation and whitespace = 0.
 */
export function countUnits(text) {
  let cjk = 0;
  let latinTokens = 0;
  let inToken = false;

  for (const ch of String(text)) {
    if (LATIN_OR_DIGIT.test(ch)) {
      if (!inToken) {
        latinTokens += 1;
        inToken = true;
      }
      continue;
    }
    inToken = false;
    if (CJK.test(ch)) cjk += 1;
  }

  return { units: cjk + latinTokens, cjk, latinTokens };
}

const isMain =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isMain) {
  const args = process.argv.slice(2);
  let text;
  if (args[0] === "--file" && args[1]) {
    text = fs.readFileSync(args[1], "utf8");
  } else if (args.length > 0) {
    text = args.join(" ");
  } else {
    text = fs.readFileSync(0, "utf8");
  }
  process.stdout.write(`${JSON.stringify(countUnits(text))}\n`);
}
