// Fortune in One Breath — rev2 (targeted tuning of the wisdom turn only).
// Premise held from rev1: the loading icon keeps spinning, some answers arrive on foot.
// Program contract: write exactly one UTF-8 text into /output/entry.txt (1..80 chars).
// Deterministic by construction: fixed string, fixed bytes, no clock, no randomness.

import * as fs from 'node:fs';
import * as path from 'node:path';

// --- The locked line (rev2) -------------------------------------------------
// Head, kept verbatim from rev1 because it already won criterion #3 in every
// judged call: let the loading icon spin.
// Tail: the wisdom turn is sharpened. Rev1 said only that answers need time;
// rev2 says what a slow answer actually carries into the room — it arrives
// already knowing why you asked. That turns patience into something an answer
// can hold, which is a claim a generic "be patient" line cannot make.
const FORTUNE: string =
  'Let the loading icon spin; some answers arrive on foot, knowing why you asked.';

// --- Gate constants (verbatim from the published gate) ----------------------
const MIN_CHARS = 1;
const MAX_CHARS = 80;
const OUTPUT_DIR = '/output';
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'entry.txt');

// --- Validation: never write a byte the sealed scorer would reject ----------
function charCount(text: string): number {
  // The gate counts characters, so count code points, not UTF-16 units.
  return Array.from(text).length;
}

function validate(text: string): void {
  if (typeof text !== 'string') {
    throw new TypeError('fortune must be a string');
  }
  const chars = charCount(text);
  if (chars < MIN_CHARS) {
    throw new Error('fortune too short: ' + chars + ' chars (min ' + MIN_CHARS + ')');
  }
  if (chars > MAX_CHARS) {
    throw new Error('fortune too long: ' + chars + ' chars (max ' + MAX_CHARS + ')');
  }
  if (text.trim().length === 0) {
    throw new Error('fortune is only white space; the gate would mark it invalid');
  }
  if (text !== text.trim()) {
    throw new Error('fortune has leading or trailing white space; refusing');
  }
  if (/[\r\n]/.test(text)) {
    throw new Error('fortune must be a single line, with no newline');
  }
}

// --- Emit: create the directory if the sandbox left it missing --------------
function emit(text: string, file: string): number {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // UTF-8 with no trailing newline: byte count equals character count here.
  fs.writeFileSync(file, text, { encoding: 'utf8' });

  // Read it back. A write that cannot be re-read as the same bytes is not a
  // delivery, and this program has to be its own witness on a second run.
  const readBack = fs.readFileSync(file, { encoding: 'utf8' });
  if (readBack !== text) {
    throw new Error('read-back mismatch at ' + file + '; refusing to report success');
  }
  return fs.statSync(file).size;
}

function main(): void {
  validate(FORTUNE);

  const bytes = emit(FORTUNE, OUTPUT_FILE);
  const chars = charCount(FORTUNE);

  // A local mirror keeps the artifact inspectable beside the source file.
  // It is not graded; a failure there must never cost the real artifact.
  try {
    const mirror = path.join(process.cwd(), 'entry.txt');
    if (path.resolve(mirror) !== path.resolve(OUTPUT_FILE)) {
      emit(FORTUNE, mirror);
    }
  } catch (error) {
    process.stderr.write('mirror skipped: ' + String(error) + '\n');
  }

  process.stdout.write(FORTUNE + '\n');
  process.stdout.write('chars=' + chars + ' bytes=' + bytes + ' target=' + OUTPUT_FILE + '\n');
}

main();
