# 📩 Sift — Spam Message Classifier

A Naive Bayes spam filter that runs entirely in the browser. Type or paste a
message, get a spam probability, and see which words pushed the decision.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=flat-square&logo=vercel&logoColor=white)

> Kodbud Data Science & AI Internship · Task 03 · rebuilt for the web

**Live app:** [Open Sift ↗](https://spammessageclassifier.vercel.app/)

---

## Overview

The internship task trained a TF-IDF + logistic-regression model and saved it with
`pickle`. A `.pkl` file cannot run in a browser, so this version retrains the same
idea as a **multinomial Naive Bayes** classifier and exports it as a 55 KB JSON
weight table. No Python server, no API call — the whole model ships with the page.

## Results

Held-out test set: **1,151 messages** never seen during training.

| Metric | Score |
| :--- | ---: |
| Accuracy | **98.61%** |
| Precision | **92.86%** |
| Recall | **96.62%** |
| F1 | **94.69%** |

|  | Predicted ham | Predicted spam |
| :--- | ---: | ---: |
| **Actual ham** | 1,026 | 12 |
| **Actual spam** | 5 | 108 |

The corpus is the classic SMS Spam Collection: **5,594 messages**, 757 of them spam
(13.5%). Splitting is deterministic by message hash (80/20), so `npm run train`
reproduces the same model and numbers.

## Features

- Spam probability with a 0–100% meter and a 50% decision line
- **Top weighted words** — the actual tokens and their log-odds contribution
- Handles words the model has never seen (reports how many were recognised)
- Six one-click samples: prize scam, text-to-win, free entry, lunch, work, class notes
- Full model card: accuracy, precision, recall, F1, confusion matrix, vocabulary size
- Privacy by design — text is never sent anywhere
- Reproducible training script using the same tokeniser as the app

## How it works

```
score      = log(P(spam) / P(ham)) + Σ weight[token] × (1 + log tf)
probability = 1 / (1 + e^−score)
```

Weights are log-likelihood ratios learned with Laplace smoothing
(`α = 1`): positive weights are spammy, negative weights are hammy. Multinomial
counts with sublinear term frequency avoid punishing long messages.

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Model | Multinomial Naive Bayes, exported to JSON |
| Training | Node script (`tools/train.mjs`) |
| Hosting | Vercel static build |

## Project structure

```
03-spam-message-classifier/
├── data/
│   └── spam.csv             # 5,594 labelled SMS messages
├── web/
│   ├── tools/train.mjs      # trains + evaluates + writes model.json
│   ├── src/
│   │   ├── classifier.ts    # tokeniser, scoring, signals
│   │   ├── model.json       # 3,702 weights + metrics (55 KB)
│   │   ├── App.tsx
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

Retrain the model (optional):

```bash
npm run train
```

```bash
npm run build      # production build → dist/
```

## Deploy on Vercel

| Setting | Value |
| :--- | :--- |
| **Root Directory** | `kodbud/03-spam-message-classifier/web` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |

No environment variables required.

## ⚠️ Limitations

The corpus is English SMS from around 2011. New scam patterns, other languages and
long email bodies will drift. The visible signal list is there so the verdict can
be argued with, not trusted blindly.
