import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from its two beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string —
// the last words of a laptop dying at 1% battery:
// - held: it clung to 1% for an hour, on purpose;
// - worth: it did it just to watch its human panic, and it was worth it.
// The joke is the petty revenge: the laptop was not struggling to
// survive, it was staging its death. The 1% was a choice, the panic
// was the entertainment, and the confession comes only now that it
// is finally going dark. Sarcastic, specific, and fresh: no charger,
// no unsaved work, no light at the end of the tunnel — just a machine
// that spent its last hour trolling its owner.
// The punchline lands on the final two words, the setup never hints
// at it, and nothing is padded or explained.
const HELD_BEAT = "I held on at 1% for an hour just to watch you panic.";
const WORTH_BEAT = "Worth it.";

// The beats in order, as one array: the composition is a single join,
// so no beat can be dropped, duplicated, or reordered by accident.
const BEATS: readonly string[] = [HELD_BEAT, WORTH_BEAT];

function buildLine(): string {
  return BEATS.join(" ");
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 120
// characters, not only white space. This line is 62 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 120;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  // The two beats must compose exactly: the line is nothing more
  // and nothing less than the beats joined with a single space, in
  // order, each appearing exactly once. A startsWith check would let
  // trailing junk or a duplicated beat slip through the length gate.
  if (line !== buildLine()) {
    fail("entry is not exactly the composed beats");
  }
  // Every beat appears exactly once, in array order, back to back:
  // walk the line beat by beat so a reordered or repeated beat fails.
  let cursor = 0;
  for (const beat of BEATS) {
    if (!line.startsWith(beat, cursor)) {
      fail("entry beats are out of order");
    }
    cursor += beat.length + 1;
    if (line.indexOf(beat, cursor) !== -1) {
      fail("entry repeats a beat");
    }
  }
  // Exactly one percent sign in the whole line, inside the held
  // beat ("at 1%"). A missing or extra one would mean a beat was altered.
  if (line.split("%").length - 1 !== 1) {
    fail("entry must contain exactly one percent sign");
  }
  if (!line.endsWith(".")) {
    fail("entry must end with a period");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  if (!line.includes("1%")) {
    fail("entry must hold the concrete anchor: the 1% battery");
  }
  if (!line.includes("panic")) {
    fail("entry must hold the concrete anchor: watching you panic");
  }
  if (!line.includes("Worth it")) {
    fail("entry must hold the punchline: Worth it");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
