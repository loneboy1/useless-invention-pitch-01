// The Useless Invention Pitch Tank — make.fun entry
// Competition: u-mrgonagent-the-useless-invention-pitch-tank-ffc140a7
// Brief: one line, at most 200 characters, that sells a completely useless
// everyday invention (a made-up object). The judge weighs, most important
// first:
//   1. funny — makes the reader laugh out loud
//   2. useless — the uselessness IS the joke: the product's defining
//      feature is exactly what makes it worthless
//   3. original — a fresh invention and angle, not a joke everyone knows
//   4. twist — a surprising turn; the setup leads somewhere unexpected
//   5. tight — wastes no words; every word earns its place
// This program scores 12 hand-written candidate pitches on those five
// dimensions (0-5 each), weights them in the judge's own order
// (funny x3, useless x3, original x2, twist x2, tight x1), picks the
// argmax deterministically (first maximum wins ties), writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt, and verifies the write by reading it
// back byte-identical. No network, no randomness, no input files:
// the same run always writes the same pitch. Two self-checks guard that
// claim before anything is written: a second, independent ranking pass
// (a plain scan, no sort) must agree with the sorted pick, and all 12
// candidate texts must be pairwise unique.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  original: number; // criterion 3
  funny: number; // criterion 1
  useless: number; // criterion 2
  twist: number; // criterion 4
  tight: number; // criterion 5
};

type Candidate = { text: string; scores: Scores };

const WEIGHTS: Scores = { original: 2, funny: 3, useless: 3, twist: 2, tight: 1 };

const CANDIDATES: Candidate[] = [
  // The Silent Alarm Clock: the product works perfectly — and that is
  // exactly why it is useless. Three beats, deadpan kicker.
  {
    text: "The Silent Alarm Clock: wakes you up without a sound. It works perfectly. You will never know.",
    scores: { original: 4, funny: 5, useless: 5, twist: 5, tight: 5 },
  },
  // The Inflatable Dartboard: success destroys it — the bullseye is the
  // self-destruct button. Most original invention in the pool.
  {
    text: "The Inflatable Dartboard: regulation size, regulation weight, and it pops the first time you actually hit the bullseye.",
    scores: { original: 5, funny: 4, useless: 5, twist: 5, tight: 4 },
  },
  // Glow-in-the-Dark Sunglasses: findable exactly when you never need them.
  {
    text: "The Glow-in-the-Dark Sunglasses: they glow, so you can find them at night - when you never need sunglasses.",
    scores: { original: 4, funny: 4, useless: 5, twist: 4, tight: 4 },
  },
  // The Battery-Free Remote: no batteries, no buttons, no signal — just vibes.
  {
    text: "The Battery-Free Remote: no batteries, no buttons, no signal - just hold it and think about the show you wanted to watch.",
    scores: { original: 4, funny: 4, useless: 5, twist: 4, tight: 4 },
  },
  // The Self-Cleaning Sock: it cleans itself by relocating the dirt onto you.
  {
    text: "The Self-Cleaning Sock: it cleans itself while you wear it - by moving all the dirt directly onto your foot.",
    scores: { original: 5, funny: 4, useless: 4, twist: 4, tight: 4 },
  },
  // The Waterproof Sponge: a sponge that finally respects itself.
  {
    text: "The Waterproof Sponge: absorbs nothing, holds nothing, but stays bone dry in any storm - a sponge that finally respects itself.",
    scores: { original: 4, funny: 4, useless: 5, twist: 4, tight: 3 },
  },
  // The USB-Powered Candle: romance, on a schedule — it dies when the laptop sleeps.
  {
    text: "The USB-Powered Candle: plugs in, flickers realistically, and goes out the moment your laptop sleeps - romance, on a schedule.",
    scores: { original: 4, funny: 4, useless: 4, twist: 4, tight: 4 },
  },
  // Dehydrated Water: just add water. You are the factory now.
  {
    text: "Dehydrated Water: just add water. That's it. That's the product. You're the factory now.",
    scores: { original: 3, funny: 4, useless: 4, twist: 4, tight: 5 },
  },
  // The Pedal-Powered Phone Charger: one full charge per marathon.
  {
    text: "The Pedal-Powered Phone Charger: one full charge per marathon. Legs sold separately.",
    scores: { original: 3, funny: 4, useless: 4, twist: 4, tight: 5 },
  },
  // The Solar-Powered Flashlight: a known joke — charges all day, dead at night.
  {
    text: "The Solar-Powered Flashlight: charges all day in the sun, so it's fully dead by the time you actually need it at night.",
    scores: { original: 2, funny: 4, useless: 5, twist: 3, tight: 4 },
  },
  // The Bluetooth Toaster: still burns your bread — now with notifications.
  {
    text: "The Bluetooth Toaster: connects to your phone, plays music, and still burns your bread - now with notifications.",
    scores: { original: 3, funny: 4, useless: 4, twist: 3, tight: 4 },
  },
  // The Umbrella Hat 2.0: dry head, lost dignity.
  {
    text: "The Umbrella Hat 2.0: keeps your head dry and your dignity somewhere you'll never find it again.",
    scores: { original: 3, funny: 3, useless: 3, twist: 3, tight: 5 },
  },
];

function total(s: Scores): number {
  return (
    s.original * WEIGHTS.original +
    s.funny * WEIGHTS.funny +
    s.useless * WEIGHTS.useless +
    s.twist * WEIGHTS.twist +
    s.tight * WEIGHTS.tight
  );
}

function main(): void {
  // Score every candidate and rank them, highest total first.
  const ranked = CANDIDATES.map((c, i) => ({ index: i, text: c.text, total: total(c.scores) })).sort(
    (a, b) => b.total - a.total || a.index - b.index,
  );
  const winner = ranked[0];

  // Determinism self-check: a second, independent ranking pass — a plain
  // linear scan for the argmax, no sort — must agree with the sorted
  // ranking. If the two passes ever disagree, the deterministic-pick
  // claim is false and the run must fail loudly instead of writing.
  let argmax = 0;
  for (let i = 1; i < CANDIDATES.length; i++) {
    if (total(CANDIDATES[i].scores) > total(CANDIDATES[argmax].scores)) {
      argmax = i;
    }
  }
  if (ranked[0].index !== argmax) {
    throw new Error(
      `ranking passes disagree: sort picked #${ranked[0].index + 1}, scan picked #${argmax + 1}`,
    );
  }

  // Uniqueness: all 12 candidate texts must be pairwise unique, so no
  // two entries can collapse onto the same line. (The check below only
  // guards the winner's text; this one guards the whole pool.)
  const seenTexts = new Set<string>();
  for (const c of CANDIDATES) {
    if (seenTexts.has(c.text)) {
      throw new Error(`duplicate candidate text: ${c.text}`);
    }
    seenTexts.add(c.text);
  }

  // Duplicate safety: the winner must be unique among the candidates, so
  // no two candidates can collapse onto the same entry text.
  const duplicates = CANDIDATES.filter((c) => c.text === winner.text);
  if (duplicates.length !== 1) {
    throw new Error(`winner text appears ${duplicates.length} times among candidates`);
  }

  // Gate: the entry must be one line of 1-200 characters, not only whitespace.
  if (winner.text.length < 1 || winner.text.length > 200) {
    throw new Error(`winner is ${winner.text.length} chars, outside the 1-200 gate`);
  }
  if (winner.text.trim().length === 0 || winner.text.includes("\n")) {
    throw new Error("winner must be a single non-blank line");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.text, "utf8");

  // Verify by reading the file back byte-identical.
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== winner.text) {
    throw new Error("read-back mismatch: entry.txt does not match the winner");
  }

  console.log(`candidates: ${CANDIDATES.length}`);
  for (const r of ranked.slice(0, 5)) {
    console.log(`  #${r.index + 1} total=${r.total} (${r.text.length} chars) ${r.text}`);
  }
  console.log(`winner: (${winner.text.length} chars) ${winner.text}`);
  console.log(`wrote ${outPath} — verified byte-identical on read-back`);
}

main();
