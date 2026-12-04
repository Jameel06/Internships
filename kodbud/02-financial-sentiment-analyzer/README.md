# 📊 Tone — Financial Sentiment Analyzer

Paste a market headline and get a directional read — **bullish, bearish or neutral** —
with every word that moved the score shown on screen.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=flat-square&logo=vercel&logoColor=white)

> Kodbud Data Science & AI Internship · Task 02 · rebuilt for the web

**Live app:** [Open Tone ↗](https://financialsentimentanalyzer.vercel.app/)

---

## Overview

The internship task was text classification: train TF-IDF + logistic regression to
label financial news as positive or negative. The original dataset had **20
headlines**, which is enough to demonstrate a pipeline but not enough to generalise.

This web version keeps the goal and makes the reasoning visible:

- **160+ finance-specific cues**, each with a signed weight
- **30 multi-word phrases** that override their single words
- **Negation handling** — “denies a profit warning” is not bearish
- **Degree handling** — “sharply” amplifies, “slightly” softens
- **Sentence-level breakdown** so a mixed article is not reduced to one number

The original 20-row dataset is preserved in `data/training-set.csv`, and the
hand-written test cases are in `data/test.txt`.

## Features

| Area | Detail |
| :--- | :--- |
| **Score** | −100 (very bearish) to +100 (very bullish), via `tanh` so long text cannot dominate |
| **Verdict** | Bullish / Bearish / Neutral with a confidence estimate |
| **Cue inspector** | Every matched term, its weight, repeat count and negation flag |
| **Meter** | Gradient gauge with a marker at the current score |
| **Sentence split** | Per-sentence direction for mixed paragraphs |
| **Samples** | Five one-click headlines covering beats, crashes, mixed news and negation |
| **Live** | Re-scores as you type; no submit button, no server call |

## Scoring model

```
raw   = Σ cue weight × intensity × negation
score = 100 × tanh(raw / 7)
```

1. **Phrase pass** — longest phrase first (`profit warning`, `beats estimates`,
   `sell-off`). Matched tokens are consumed so they are not scored twice.
2. **Single-word pass** — remaining tokens look up the weighted lexicon.
3. **Context** — a negator within three tokens flips the sign (×−0.85); an
   intensifier before the cue scales it by 1.35, a softener by 0.6.
4. **Normalise** — `tanh` bounds the output and keeps small inputs readable.

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Hand-written CSS |
| Logic | Pure TypeScript — no API, no model download |
| Hosting | Vercel static build |

## Project structure

```
02-financial-sentiment-analyzer/
├── data/
│   ├── training-set.csv     # original 20 labelled headlines
│   └── test.txt             # original manual test cases
├── web/
│   ├── src/
│   │   ├── App.tsx          # input, verdict, cue inspector, breakdown
│   │   ├── sentiment.ts     # lexicon, phrase matching, negation, scoring
│   │   └── styles.css
│   ├── index.html
│   └── package.json
└── README.md
```

## Run locally

```bash
cd web
npm install
npm run dev
```

```bash
npm run build      # production build → dist/
```

## Deploy on Vercel

| Setting | Value |
| :--- | :--- |
| **Root Directory** | `kodbud/02-financial-sentiment-analyzer/web` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |

No environment variables required.

## ⚠️ Limitations

A lexicon cannot understand sarcasm, hedging or numbers (“profit fell 2% but beat
estimates”). The cue list is deliberately visible so the reader can audit the
verdict instead of trusting it. Educational use only — not investment advice.
