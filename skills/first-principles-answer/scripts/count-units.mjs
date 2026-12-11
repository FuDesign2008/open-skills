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

/**
 * Count a sentence under a word budget:
 * one whitespace-separated chunk with a Latin/digit word = 1,
 * each CJK character inside the chunk = 1,
 * punctuation and whitespace = 0.
 */
export function countWords(text) {
  let cjk = 0;
  let latinWords = 0;

  for (const chunk of String(text).trim().split(/\s+/u)) {
    if (!chunk) continue;
    let hasLatinWord = false;
    for (const ch of chunk) {
      if (CJK.test(ch)) {
        cjk += 1;
      } else if (LATIN_OR_DIGIT.test(ch)) {
        hasLatinWord = true;
      }
    }
    if (hasLatinWord) latinWords += 1;
  }

  return { units: cjk + latinWords, cjk, latinTokens: latinWords };
}

const isMain =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isMain) {
  const rawArgs = process.argv.slice(2);
  const wordsMode = rawArgs[0] === "--words";
  const args = wordsMode ? rawArgs.slice(1) : rawArgs;
  let text;
  if (args[0] === "--file" && args[1]) {
    text = fs.readFileSync(args[1], "utf8");
  } else if (args.length > 0) {
    text = args.join(" ");
  } else {
    text = fs.readFileSync(0, "utf8");
  }
  const counter = wordsMode ? countWords : countUnits;
  process.stdout.write(`${JSON.stringify(counter(text))}\n`);
}
