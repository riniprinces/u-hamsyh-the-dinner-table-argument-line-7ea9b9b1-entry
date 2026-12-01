// Dinner Table Argument Line — make.fun entry, harness program/v1.
//
// What this program does: it writes ONE plain-text sentence to
// /output/entry.txt — a single unpopular food opinion that could spark an
// argument at any dinner table. The sealed gate accepts UTF-8 text of
// 1-180 characters, so the line is validated here before it is written and
// the run exits non-zero if it ever falls outside the gate.
//
// The line itself: salting your food before tasting it is not seasoning,
// it is a confession that you never trusted the cook. It reads like
// something a guest would actually blurt out mid-meal — which is why the
// table erupts.
//
// Node 22, standard library only. No dependencies, no network.
//
//   Run:  node main.ts
//   Out:  /output/entry.txt (falls back to ./output/entry.txt locally)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// --- the entry -------------------------------------------------------------
//
// Built from parts so the sentence stays readable in the source; the joined
// result is one line, one sentence, 117 characters — comfortably inside the
// 180-character gate, with room to spare for nothing else.
const LINE_PARTS = [
  "If you salt your food before tasting it,",
  "you are not seasoning dinner,",
  "you are confessing you never trusted the cook.",
];

const GATE = { min: 1, max: 180 };
const OUTPUT_NAME = "entry.txt";
const SANDBOX_DIR = "/output";

// --- validation ------------------------------------------------------------

function countChars(text) {
  // Code points, matching how the gate counts UTF-8 characters.
  return [...text].length;
}

function checkLine(line) {
  const faults = [];
  if (line === "") faults.push("empty line");
  if (line !== line.trim()) faults.push("leading or trailing whitespace");
  if (/[\r\n]/.test(line)) faults.push("must be exactly one line");
  const n = countChars(line);
  if (n < GATE.min) faults.push(`${n} chars, below the ${GATE.min} minimum`);
  if (n > GATE.max) faults.push(`${n} chars, over the ${GATE.max} cap`);
  return faults;
}

// --- output ----------------------------------------------------------------

function resolveOutputPath() {
  const here = dirname(fileURLToPath(import.meta.url));
  const dirs = [];
  if (process.env.OUTPUT_DIR) dirs.push(resolve(process.env.OUTPUT_DIR));
  dirs.push(SANDBOX_DIR, join(here, "output"));

  for (const dir of dirs) {
    try {
      mkdirSync(dir, { recursive: true });
      return join(dir, OUTPUT_NAME);
    } catch {
      // Not writable here (e.g. /output does not exist locally) — try next.
    }
  }
  throw new Error("could not find a writable output directory");
}

function writeAndVerify(path, line) {
  writeFileSync(path, line + "\n", "utf8");
  const readBack = readFileSync(path, "utf8").trimEnd();
  if (readBack !== line) {
    throw new Error(`verification failed: ${path} does not hold the entry line`);
  }
}

// --- main ------------------------------------------------------------------

function main() {
  const line = LINE_PARTS.join(" ");
  const faults = checkLine(line);
  if (faults.length > 0) {
    for (const fault of faults) console.error(`gate: ${fault}`);
    process.exit(1);
  }

  const outPath = resolveOutputPath();
  writeAndVerify(outPath, line);
  console.log(`wrote ${countChars(line)} chars to ${outPath}`);
  console.log(line);
}

main();
