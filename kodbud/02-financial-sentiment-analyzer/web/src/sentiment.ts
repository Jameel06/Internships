export type Label = "Bullish" | "Bearish" | "Neutral";

export type Match = {
  term: string;
  weight: number;
  count: number;
  negated: boolean;
};

export type SentenceScore = { text: string; score: number; label: Label };

export type Analysis = {
  score: number;
  raw: number;
  label: Label;
  confidence: number;
  matches: Match[];
  positives: number;
  negatives: number;
  words: number;
  sentences: SentenceScore[];
};

/** Single-word finance cues. Magnitude = how strongly the word moves a headline. */
const SINGLES: Record<string, number> = {
  // price action
  surge: 3.2, surges: 3.2, surged: 3.2, soar: 3.4, soars: 3.4, soared: 3.4,
  rally: 3.0, rallies: 3.0, rallied: 3.0, jump: 2.6, jumps: 2.6, jumped: 2.6,
  climb: 2.2, climbs: 2.2, climbed: 2.2, gain: 2.0, gains: 2.0, gained: 2.0,
  rise: 2.0, rises: 2.0, rose: 2.0, higher: 2.2, up: 1.2, rebound: 2.8,
  rebounds: 2.8, recovery: 2.4, outperform: 3.0, outperforms: 3.0, upgrade: 3.0,
  upgraded: 3.0, bullish: 3.4, boom: 2.8, record: 2.6, breakout: 2.6,

  // fundamentals
  profit: 1.8, profits: 1.8, profitable: 2.2, earnings: 1.2, revenue: 0.8,
  growth: 2.2, grows: 1.8, grew: 1.8, expanding: 2.0, expansion: 2.0,
  strong: 2.4, stronger: 2.4, robust: 2.4, solid: 1.8, healthy: 1.8,
  beats: 2.8, beat: 2.8, exceeds: 2.6, "record-high": 3.4, dividend: 1.6,
  buyback: 2.2, "buy-back": 2.2, "free-cash-flow": 1.6, margin: 0.8,
  "margin-expansion": 2.6, demand: 1.2, optimism: 2.6, optimistic: 2.6,
  confidence: 2.0, approval: 1.6, approved: 1.6, contract: 1.6, deal: 1.4,
  partnership: 1.6, acquisition: 1.2, breakthrough: 3.0, innovative: 1.6,
  win: 2.2, wins: 2.2, won: 2.2, "all-time-high": 3.6,

  // downside
  crash: -3.6, crashes: -3.6, crashed: -3.6, plunge: -3.4, plunges: -3.4,
  plunged: -3.4, plummet: -3.4, plummets: -3.4, slump: -2.8, slumps: -2.8,
  fall: -2.2, falls: -2.2, fell: -2.2, drop: -2.2, drops: -2.2, dropped: -2.2,
  decline: -2.2, declines: -2.2, declined: -2.2, lower: -2.0, down: -1.2,
  loss: -2.4, losses: -2.4, weak: -2.4, weaker: -2.4, weakness: -2.4,
  miss: -2.6, misses: -2.6, missed: -2.6, downgrade: -3.0, downgraded: -3.0,
  bearish: -3.4, recession: -2.8, slowdown: -2.4, inflation: -1.8,
  fear: -2.0, fears: -2.0, panic: -2.6, "sell-off": -3.2, selloff: -3.2,
  warning: -2.6, warns: -2.4, warned: -2.4, cut: -2.4, cuts: -2.4,
  layoffs: -3.0, bankruptcy: -3.8, bankrupt: -3.8, default: -3.2,
  lawsuit: -2.2, probe: -2.0, investigation: -2.0, fraud: -3.6, scandal: -3.2,
  crisis: -3.2, collapse: -3.4, penalty: -2.2, fine: -1.6, npa: -2.6,
  npas: -2.6, debt: -1.2, dilution: -2.0, delisting: -3.0, "profit-warning": -3.8,
  "guidance-cut": -3.6, layoff: -3.0, shutdown: -3.0, halt: -2.2,
};

/** Multi-word cues win over their single words ("profit warning" is not a profit). */
const PHRASES: [string, number][] = [
  ["beats estimates", 3.6], ["beat estimates", 3.6], ["tops estimates", 3.4],
  ["misses estimates", -3.6], ["missed estimates", -3.6], ["below estimates", -3.2],
  ["record high", 3.6], ["all-time high", 3.8], ["record profit", 3.4],
  ["strong demand", 2.6], ["weak demand", -2.6], ["profit warning", -3.8],
  ["guidance cut", -3.6], ["cuts guidance", -3.6], ["raises guidance", 3.2],
  ["job cuts", -3.0], ["margin expansion", 2.8], ["cash flow", 1.0],
  ["free cash flow", 1.6], ["rate hike", -1.6], ["rate cut", 1.8],
  ["bull market", 3.4], ["bear market", -3.4], ["sell off", -3.0],
  ["supply chain", -0.8], ["going concern", -3.2], ["class action", -2.4],
  ["share buyback", 2.2], ["stock split", 1.2], ["quarterly results", 0.6],
];

const PHRASE_TOKENS = PHRASES.map(([phrase, weight]) => ({
  tokens: phrase.split(" "),
  weight,
  phrase,
})).sort((a, b) => b.tokens.length - a.tokens.length);

const NEGATORS = new Set([
  "not", "no", "never", "without", "unlikely", "denies", "denied", "deny",
  "isn't", "wasn't", "aren't", "weren't", "didn't", "doesn't", "don't",
  "won't", "cannot", "can't", "hardly", "barely", "fails", "failed",
]);

const INTENSIFIERS = new Set([
  "very", "sharply", "significantly", "massively", "hugely", "strongly",
  "steep", "steeply", "record", "dramatically", "surprisingly",
]);

const SOFTENERS = new Set(["slightly", "marginally", "modestly", "somewhat"]);

function tokenize(text: string): string[] {
  return (
    text
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .match(/[a-z0-9$%]+(?:-[a-z0-9$%]+)*/g) || []
  );
}

function labelFor(score: number): Label {
  if (score >= 10) return "Bullish";
  if (score <= -10) return "Bearish";
  return "Neutral";
}

function scaleScore(raw: number): number {
  return Math.round(100 * Math.tanh(raw / 7));
}

function confidenceFor(score: number): number {
  const strength = Math.abs(score);
  if (strength < 10) return Math.round(92 - strength * 3.2);
  return Math.round(Math.min(97, 52 + strength * 0.48));
}

/** Score one block of text, returning the weighted cues that were found. */
function scoreText(text: string) {
  const tokens = tokenize(text);
  const consumed = new Array(tokens.length).fill(false);
  const matches: Match[] = [];
  let raw = 0;

  const apply = (term: string, base: number, at: number, start: number, length: number) => {
    let weight = base;

    if (at > 0) {
      const prev = tokens[at - 1];
      if (INTENSIFIERS.has(prev)) weight *= 1.35;
      else if (SOFTENERS.has(prev)) weight *= 0.6;
    }

    let negated = false;
    for (let back = 1; back <= 3 && start - back >= 0; back += 1) {
      const token = tokens[start - back];
      if (NEGATORS.has(token)) {
        negated = true;
        break;
      }
      if (
        back >= 2 &&
        token === "to" &&
        (tokens[start - back - 1] === "fails" || tokens[start - back - 1] === "failed")
      ) {
        negated = true;
        break;
      }
    }

    if (negated) weight *= -0.85;

    for (let offset = 0; offset < length; offset += 1) consumed[start + offset] = true;

    const existing = matches.find((match) => match.term === term);
    if (existing) existing.count += 1;
    else matches.push({ term, weight, count: 1, negated });

    raw += weight;
  };

  for (let i = 0; i < tokens.length; i += 1) {
    if (consumed[i]) continue;

    const phrase = PHRASE_TOKENS.find(({ tokens: parts }) =>
      parts.every((part, offset) => tokens[i + offset] === part),
    );
    if (phrase) {
      apply(phrase.phrase, phrase.weight, i, i, phrase.tokens.length);
      continue;
    }

    const single = SINGLES[tokens[i]];
    if (single !== undefined) apply(tokens[i], single, i, i, 1);
  }

  return { raw, matches, words: tokens.length };
}

export function analyze(text: string): Analysis {
  const trimmed = text.trim();
  const { raw, matches, words } = scoreText(trimmed);
  const score = scaleScore(raw);

  const positives = matches.filter((match) => match.weight > 0).length;
  const negatives = matches.filter((match) => match.weight < 0).length;

  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .slice(0, 6)
    .map((sentence) => {
      const sentenceScore = scaleScore(scoreText(sentence).raw);
      return { text: sentence, score: sentenceScore, label: labelFor(sentenceScore) };
    });

  return {
    score,
    raw,
    label: labelFor(score),
    confidence: words === 0 ? 0 : confidenceFor(score),
    matches: matches.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight)),
    positives,
    negatives,
    words,
    sentences,
  };
}

export const SAMPLES = [
  "Reliance reports strong quarterly earnings growth as profit beats estimates and margins expand.",
  "Sensex crashes 1,200 points as global recession fears trigger a broad sell-off; investors panic.",
  "TCS shares rise after the company wins a large multi-year deal, though management warned about a slow second half.",
  "The company denies reports of a profit warning, saying its guidance is unchanged and cash flow remains strong.",
  "HDFC Bank posts flat profit as rising NPAs and higher expenses offset steady loan growth.",
];
