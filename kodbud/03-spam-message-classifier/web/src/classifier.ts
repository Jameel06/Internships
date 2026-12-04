import model from "./model.json";

const WEIGHTS = model.weights as Record<string, number>;

export type Signal = { token: string; contribution: number; weight: number };
export type Classification = {
  probability: number;
  spam: boolean;
  signals: Signal[];
  tokens: number;
  known: number;
  score: number;
};

export const MODEL = model;
export const METRICS = model.metrics;
export const DATASET = model.dataset;

/** Must match tools/train.mjs. */
export function tokenize(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9$£]+/g) || [];
  return matches.filter((token) => token.length >= 2);
}

export function classify(text: string): Classification {
  const tokens = tokenize(text);
  const frequencies = new Map<string, number>();
  for (const token of tokens) frequencies.set(token, (frequencies.get(token) || 0) + 1);

  let score = model.bias;
  let known = 0;
  const signals: Signal[] = [];

  for (const [token, count] of frequencies) {
    const weight = WEIGHTS[token];
    if (weight === undefined) continue;
    known += 1;
    const contribution = weight * (1 + Math.log(count));
    score += contribution;
    signals.push({ token, contribution, weight });
  }

  signals.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return {
    probability: 1 / (1 + Math.exp(-score)),
    spam: score > 0,
    signals: signals.slice(0, 10),
    tokens: tokens.length,
    known,
    score,
  };
}

export const SAMPLES = [
  {
    label: "Prize scam",
    text: "Congratulations! You have won a £2,000 cash prize. Call 09061701461 now to claim your reward. Urgent!",
  },
  {
    label: "Text-to-win",
    text: "URGENT! Your mobile number has been awarded a bonus. Text WIN to 80086 to collect your £1000 prize.",
  },
  {
    label: "Free entry",
    text: "Free entry in 2 a weekly competition to win FA Cup final tickets. Text FA to 87121 now to receive your entry.",
  },
  {
    label: "Lunch plan",
    text: "Hey, are we still meeting for lunch at 1? I'll be outside the library.",
  },
  {
    label: "Work note",
    text: "The report is ready. I've emailed the final deck — let me know if the numbers look right.",
  },
  {
    label: "Class notes",
    text: "Can you send me the notes from today's class? I missed the last part.",
  },
];
