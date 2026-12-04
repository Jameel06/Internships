/**
 * Trains a multinomial Naive Bayes spam classifier on the SMS Spam Collection
 * and writes a compact JSON model for the browser.
 *
 *   node tools/train.mjs
 *
 * Tokenisation here must stay in sync with src/classifier.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(here, "..", "..", "data", "spam.csv");
const outPath = path.join(here, "..", "src", "model.json");

const ALPHA = 1;

function tokenize(text) {
  const matches = text.toLowerCase().match(/[a-z0-9$£]+/g) || [];
  return matches.filter((token) => token.length >= 2);
}

function hash(text) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

const rows = fs
  .readFileSync(dataPath, "utf8")
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => {
    const tab = line.indexOf("\t");
    return { label: line.slice(0, tab).trim(), text: line.slice(tab + 1) };
  })
  .filter((row) => (row.label === "spam" || row.label === "ham") && row.text);

const train = [];
const test = [];
for (const row of rows) {
  const tokens = tokenize(row.text);
  if (tokens.length === 0) continue;
  const target = hash(row.text) % 5 === 0 ? test : train;
  target.push({ spam: row.label === "spam", tokens });
}

// Document frequency over the training split.
const docFreq = new Map();
for (const doc of train) {
  for (const token of new Set(doc.tokens)) {
    docFreq.set(token, (docFreq.get(token) || 0) + 1);
  }
}
const vocab = new Set([...docFreq].filter(([, count]) => count >= 2).map(([token]) => token));

const totals = { spam: 0, ham: 0 };
const counts = { spam: new Map(), ham: new Map() };
let nSpam = 0;
let nHam = 0;

for (const doc of train) {
  const cls = doc.spam ? "spam" : "ham";
  if (doc.spam) nSpam += 1;
  else nHam += 1;

  const tf = new Map();
  for (const token of doc.tokens) {
    if (vocab.has(token)) tf.set(token, (tf.get(token) || 0) + 1);
  }
  for (const [token, count] of tf) {
    const weight = 1 + Math.log(count);
    counts[cls].set(token, (counts[cls].get(token) || 0) + weight);
    totals[cls] += weight;
  }
}

const V = vocab.size;
const weights = {};
for (const token of vocab) {
  const spam = counts.spam.get(token) || 0;
  const ham = counts.ham.get(token) || 0;
  const logSpam = Math.log((spam + ALPHA) / (totals.spam + ALPHA * V));
  const logHam = Math.log((ham + ALPHA) / (totals.ham + ALPHA * V));
  weights[token] = Number((logSpam - logHam).toFixed(3));
}

const bias = Number((Math.log((nSpam + 1) / (nHam + 1))).toFixed(4));

function score(tokens) {
  let value = bias;
  const tf = new Map();
  for (const token of tokens) tf.set(token, (tf.get(token) || 0) + 1);
  for (const [token, count] of tf) {
    const weight = weights[token];
    if (weight !== undefined) value += weight * (1 + Math.log(count));
  }
  return value;
}

let tp = 0;
let fp = 0;
let tn = 0;
let fn = 0;
for (const doc of test) {
  const predicted = score(doc.tokens) > 0;
  if (predicted && doc.spam) tp += 1;
  else if (predicted && !doc.spam) fp += 1;
  else if (!predicted && doc.spam) fn += 1;
  else tn += 1;
}

const accuracy = (tp + tn) / (tp + tn + fp + fn);
const precision = tp / (tp + fp || 1);
const recall = tp / (tp + fn || 1);
const f1 = (2 * precision * recall) / (precision + recall || 1);

const model = {
  bias,
  weights,
  dataset: {
    total: rows.length,
    spam: rows.filter((row) => row.label === "spam").length,
    train: train.length,
    test: test.length,
    vocab: V,
  },
  metrics: {
    accuracy: Number(accuracy.toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1: Number(f1.toFixed(4)),
    tp,
    fp,
    tn,
    fn,
  },
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(model));
console.log(
  `rows ${rows.length} | train ${train.length} test ${test.length} | vocab ${V} | ` +
    `acc ${(accuracy * 100).toFixed(2)}% prec ${(precision * 100).toFixed(2)}% ` +
    `rec ${(recall * 100).toFixed(2)}% | ${(fs.statSync(outPath).size / 1024).toFixed(0)} KB`,
);
