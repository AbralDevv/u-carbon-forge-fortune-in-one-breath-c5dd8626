/**
 * Fortune in One Breath — rev3 entry writer.
 *
 * Writes exactly one fortune-cookie line to /output/entry.txt.
 * Deterministic by construction: no clock, no randomness, no network,
 * no environment-dependent branching in the artifact path. Two runs from
 * a clean state produce byte-identical output.
 *
 * Gate contract (competition.yaml):
 *   /output/entry.txt is UTF-8 text of 1..80 characters, not only white space.
 * We enforce the gate before writing, and read the bytes back after writing,
 * so a bad artifact can never be reported as a good one.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

/** The locked line. Premise: openness to what is still unfinished. */
const FORTUNE =
  "Let the draft stay unfinished; some sentences are truer before they close.";

/** Gate bounds from the competition rules. */
const MIN_CHARS = 1;
const MAX_CHARS = 80;

/** Default artifact path; an explicit argv[2] is honoured for local dry runs. */
const DEFAULT_PATH = "/output/entry.txt";

/** Count Unicode code points, so the 80-character cap is measured the way the gate does. */
function codePointLength(text: string): number {
  return Array.from(text).length;
}

/**
 * Validate the line against the gate before it touches the filesystem.
 * Throws on the first violation; returns the exact text to write on success.
 */
function validate(line: string): string {
  if (typeof line !== "string") {
    throw new Error("fortune must be a string");
  }
  if (line !== line.normalize("NFC")) {
    throw new Error("fortune is not NFC-normalised");
  }
  if (!line.isWellFormed()) {
    throw new Error("fortune contains lone surrogates and is not valid UTF-8 text");
  }

  const chars = codePointLength(line);
  if (chars < MIN_CHARS) {
    throw new Error(`fortune is empty (needs at least ${MIN_CHARS} character)`);
  }
  if (chars > MAX_CHARS) {
    throw new Error(`fortune is ${chars} characters, over the ${MAX_CHARS} cap`);
  }
  if (line.trim().length === 0) {
    throw new Error("fortune is only white space, which the gate refuses");
  }
  if (line !== line.trim()) {
    throw new Error("fortune carries leading or trailing white space");
  }
  if (/[\r\n\u2028\u2029]/.test(line)) {
    throw new Error("fortune spans more than one line");
  }
  if (/\s{2,}/.test(line)) {
    throw new Error("fortune contains repeated white space");
  }

  // One sentence, one closing mark: this is a fortune cookie slip, not a paragraph.
  const body = line.slice(0, -1);
  if (!line.endsWith(".")) {
    throw new Error("fortune must end with a single full stop");
  }
  if (/[.!?]/.test(body)) {
    throw new Error("fortune holds more than one sentence-final mark");
  }

  // Two clauses at most: one semicolon is the whole allowance.
  const semicolons = (line.match(/;/g) ?? []).length;
  if (semicolons > 1) {
    throw new Error(`fortune has ${semicolons} semicolons; at most 1 is allowed`);
  }

  return line;
}

/** Write the line and prove the bytes on disk are the bytes we meant. */
function emit(path: string, line: string): void {
  const payload = Buffer.from(line, "utf8");

  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, payload);

  const readBack = readFileSync(path);
  if (!readBack.equals(payload)) {
    throw new Error("read-back mismatch: the file on disk is not the bytes we wrote");
  }
  if (readBack.length !== Buffer.byteLength(line, "utf8")) {
    throw new Error("read-back length mismatch");
  }
  if (readBack.toString("utf8") !== line) {
    throw new Error("read-back text mismatch");
  }

  const chars = codePointLength(readBack.toString("utf8"));
  process.stdout.write(
    `wrote ${readBack.length} bytes / ${chars} chars to ${path}\n${line}\n`,
  );
}

function main(): void {
  const args = process.argv.slice(2);
  const path = args.length > 0 && args[0].length > 0 ? args[0] : DEFAULT_PATH;

  const line = validate(FORTUNE);
  emit(path, line);
}

main();
