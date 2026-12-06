// Bitcoin Price Tomorrow: One Number, One Reason
// Entry program for make.fun bounty
// u-jackxyz72-bitcoin-price-tomorrow-one-number-one-b65aaf2f
//
// Target: Binance BTC/USDT daily close at 00:00 UTC on 2026-12-07
// (the day after the entry deadline of 2026-12-06T16:05:00Z).
//
// The call, researched 2026-12-06 ~01:00 UTC:
//   - BTC (Binance BTC/USDT) was trading near $43,194 after a Saturday
//     intraday low of $40,907 — the worst weekly drop since March 2020.
//   - Trigger: the Dec 2 joint NSA / CISA / White House statement on AI
//     findings affecting cryptography, plus $715.6M of spot-ETF outflows
//     and a record ~$4B single-day realized-loss capitulation on Dec 3.
//   - Forced selling flushed out: $3.7B of leveraged positions liquidated
//     in 24h, 86% of them longs. Capitulation days of that size exhaust
//     sellers; the tape held above the ~$40,940 support and reclaimed $43k.
//   - So the bounce continues, but stalls just under $45,000 — the round
//     level that was support on Dec 5 and flipped to resistance.
//   - Call: $44,850 — a dead-cat bounce that gets close to, but does not
//     retake, the flipped $45,000 level by the Dec 7 close.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The call
// ---------------------------------------------------------------------------

const PRICE_USD = 44850;

const REASON =
  "The record capitulation flushed billions in leveraged longs and the " +
  "AI-cryptography panic is exhausted, so the bounce stalls just under " +
  "the round level that flipped from support to resistance.";

function buildEntry(): string {
  const price = `$${PRICE_USD.toLocaleString("en-US")}`;
  return `Bitcoin will close at ${price}. ${REASON}`;
}

// ---------------------------------------------------------------------------
// verifyGate — the entry must carry exactly one price and one reason.
// Anything that looks like a second guess, a range, or an essay fails.
// ---------------------------------------------------------------------------

const MAX_CHARS = 280;

// Words / marks that turn a call into a hedge instead of one number.
const HEDGE_MARKERS = [
  "range",
  "between",
  "around",
  "approximately",
  "roughly",
  "maybe",
  "could be",
  "either",
  "~",
  "–",
  "—",
  "..",
];

// A conditional ladder ("if it breaks X, then Y") is a second guess wearing
// a raincoat: the judge brief bans it outright, so the gate bans it too.
const CONDITIONAL_MARKERS = ["if ", "unless", "should it", "otherwise", "or else"];

// A real Bitcoin price, not a typo: a missing zero or an extra zero must
// never survive as the call.
const PRICE_MIN_USD = 1000;
const PRICE_MAX_USD = 250000;

// The reasoning has to name something concrete: a level, a catalyst, a
// flow, or a pattern — not generic momentum or vague sentiment.
const CONCRETE_ANCHORS = [
  "capitulation",
  "leveraged",
  "liquidat",
  "panic",
  "support",
  "resistance",
  "outflow",
  "flush",
];

function fail(message: string): never {
  throw new Error(`verifyGate failed: ${message}`);
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function verifyGate(text: string): void {
  // 1. The house gate: 1–280 UTF-8 characters, not only whitespace.
  if (text.trim().length === 0) fail("entry is empty or only whitespace");
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} chars, over the ${MAX_CHARS} cap`);
  }
  if (text !== text.trim()) fail("entry has leading or trailing whitespace");

  // 2. Exactly one $-price token, and it must be the call in sentence one.
  const priceTokens = text.match(/\$[0-9][0-9,]*/g) ?? [];
  if (priceTokens.length !== 1) {
    fail(`expected exactly 1 price token, found ${priceTokens.length}`);
  }
  const expectedPrice = `$${PRICE_USD.toLocaleString("en-US")}`;
  if (priceTokens[0] !== expectedPrice) {
    fail(`price token ${priceTokens[0]} is not the call ${expectedPrice}`);
  }

  // 2b. The call must be a plausible Bitcoin price, not a typo.
  const numericPrice = Number(priceTokens[0].replace(/[$,]/g, ""));
  if (!Number.isInteger(numericPrice)) fail("price token is not a whole number");
  if (numericPrice < PRICE_MIN_USD || numericPrice > PRICE_MAX_USD) {
    fail(`price ${numericPrice} is outside the plausible band ${PRICE_MIN_USD}–${PRICE_MAX_USD}`);
  }

  // 3. No other digits anywhere: a second number reads as a second guess.
  const withoutPrice = text.replace(priceTokens[0], "");
  if (/[0-9]/.test(withoutPrice)) {
    fail("entry contains a number besides the single call price");
  }

  // 4. Exactly two sentences: the call, then one sentence of reasoning.
  const sentences = splitSentences(text);
  if (sentences.length !== 2) {
    fail(`expected exactly 2 sentences, found ${sentences.length}`);
  }
  if (!sentences[0].includes(expectedPrice)) {
    fail("first sentence does not carry the price");
  }

  // 5. No hedging: no range words, no tildes, no dashes that smuggle a band.
  const lowered = text.toLowerCase();
  for (const marker of HEDGE_MARKERS) {
    if (lowered.includes(marker)) {
      fail(`hedge marker found: ${JSON.stringify(marker)}`);
    }
  }

  // 5b. No conditional ladder hiding a second guess in the reasoning.
  for (const marker of CONDITIONAL_MARKERS) {
    if (lowered.includes(marker)) {
      fail(`conditional-ladder marker found: ${JSON.stringify(marker)}`);
    }
  }

  // 6. The reasoning sentence must anchor on something concrete.
  const reason = sentences[1].toLowerCase();
  const hits = CONCRETE_ANCHORS.filter((a) => reason.includes(a));
  if (hits.length < 2) {
    fail(
      `reasoning names too little concrete ground (anchors: ${hits.join(", ") || "none"})`,
    );
  }
  if (reason.length < 40) fail("reasoning sentence is too thin to be a reason");
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

function main(): void {
  // Build twice: the text must be byte-identical on every run.
  const first = buildEntry();
  const second = buildEntry();
  if (first !== second) fail("entry is not deterministic across builds");

  verifyGate(first);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, first, "utf8");

  // Read it back and re-verify the exact bytes on disk.
  const onDisk = readFileSync(outPath, "utf8");
  if (onDisk !== first) fail("bytes on disk differ from the built entry");
  verifyGate(onDisk);

  console.log(onDisk);
  console.log(`verifyGate: OK (${first.length} chars, 1 price, 2 sentences)`);
}

main();
