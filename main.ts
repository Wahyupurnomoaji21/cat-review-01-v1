// One Line Only: Your Cat's Honest Review of You — v1.
//
// The program carries exactly one line of text and writes it, byte for
// byte, to entry.txt. Nothing else is written, and nothing is printed
// except a short confirmation on stdout.
//
// The line, as the cat would file it:
//
//   "Two stars: warm laptop, soft lap — but he locks the door at 3am
//    and files my zoomies as a noise complaint."
//
// Why this line: it is a review, not a joke about a cat. The cat gives
// credit where it is due (two stars, warm laptop, soft lap), then turns
// on its human with a single grievance that flips the household
// hierarchy — the human is the one who locks doors and files paperwork,
// while the cat's 3am zoomies are treated as a noise violation. One
// concrete detail does the work (the locked door at 3am), the twist is
// the word "files": the human went bureaucratic on the cat. No can
// opener, no empty bowl, nothing the reader has heard a hundred times.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The review, exactly as the cat filed it. 106 characters, one line.
// The em dash is written as \u2014 so the source stays plain ASCII.
const CAT_REVIEW =
  "Two stars: warm laptop, soft lap \u2014 but he locks the door at 3am and files my zoomies as a noise complaint.";

const ENTRY_FILE = "entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 120;

// Count code points, not UTF-16 units, so the em dash counts once.
function charCount(text: string): number {
  return [...text].length;
}

// Every rule the gate publishes, checked in one place before writing.
const REVIEW_RULES: Array<{
  test: (text: string) => boolean;
  problem: string;
}> = [
  {
    test: (text) => charCount(text) >= MIN_CHARS && charCount(text) <= MAX_CHARS,
    problem: `review must be ${MIN_CHARS}-${MAX_CHARS} characters`,
  },
  {
    test: (text) => text.trim() === text && text.trim().length > 0,
    problem: "review must not start, end, or consist of whitespace",
  },
  {
    test: (text) => !/[\r\n]/.test(text),
    problem: "review must be a single line",
  },
  {
    test: (text) => !/ {2,}/.test(text),
    problem: "review must not contain doubled spaces",
  },
];

function checkReview(text: string): void {
  for (const rule of REVIEW_RULES) {
    if (!rule.test(text)) {
      throw new Error(rule.problem);
    }
  }
}

// The grader runs from its own directory, so the output directory is
// never a relative path: it comes from the environment, or from this
// file's own location when the environment says nothing.
function outputDirectory(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir !== undefined && envDir.trim() !== "") {
    return envDir;
  }
  return resolve(dirname(fileURLToPath(import.meta.url)), "output");
}

function main(): void {
  checkReview(CAT_REVIEW);

  const dir = outputDirectory();
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  const target = resolve(dir, ENTRY_FILE);

  // No trailing newline: the file is the review, byte for byte.
  writeFileSync(target, CAT_REVIEW, { encoding: "utf8" });

  const written = readFileSync(target, { encoding: "utf8" });
  if (written !== CAT_REVIEW) {
    throw new Error("entry.txt differs from the review it should hold");
  }

  console.log(
    `wrote "${CAT_REVIEW}" (${charCount(CAT_REVIEW)} chars, one line) to ${target}`,
  );
}

main();
