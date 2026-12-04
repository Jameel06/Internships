# 💰 FinBot — AI Finance Assistant

A finance chatbot for Indian users: SIP, mutual funds, tax, budgeting — plus a
**live NSE quote** path when you ask for a share price.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-Functions-000000?style=flat-square&logo=vercel&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-Llama%203.3-f55036?style=flat-square)
![Yahoo Finance](https://img.shields.io/badge/Yahoo%20Finance-live%20quotes-6001D2?style=flat-square)

> Kodbud Data Science & AI Internship · Task 04 · rebuilt for the web

**Live app:** [Open FinBot ↗](https://finbotaichatbot.vercel.app/)

---

## Overview

The internship version was a Streamlit chat window calling Groq's Python SDK.
This version keeps the behaviour but moves the secrets and network calls to a
**Vercel serverless function**, so the browser never sees the API key.

Two request types are handled by the same endpoint:

1. **Price query** — “TCS share price”, “Reliance rate”, “Nifty today”. The
   function maps the company name to an NSE ticker, pulls a delayed quote from
   Yahoo Finance, and answers with a price card. No LLM call, no hallucinated price.
2. **Everything else** — the conversation is sent to Groq
   (`llama-3.3-70b-versatile`) with a finance-only system prompt.

## Features

- Chat UI with streaming-style typing indicator and auto-scroll
- 30+ Indian company → ticker mappings, including Nifty and Sensex
- Live price card with day change, currency and exchange
- Six suggested questions that work out of the box
- Clear conversation, error bubbles, disabled state while waiting
- Server-side key handling; the client bundle contains no secrets
- Graceful “key not configured” message instead of a crash

## Architecture

```
Browser (React)
   │  POST /api/chat { messages }
   ▼
Vercel Function  api/chat.js
   ├── detectTicker()  ──►  Yahoo Finance chart API  ──►  price card
   └── otherwise       ──►  Groq chat completions    ──►  text reply
```

The function rejects non-POST requests, keeps only the last 12 messages and
truncates each to 2,000 characters.

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| LLM | Groq · `llama-3.3-70b-versatile` |
| Quotes | Yahoo Finance public chart endpoint |
| Hosting | Vercel (static site + one function) |

## Project structure

```
04-finbot-ai-chatbot/
├── web/
│   ├── api/chat.js          # Vercel function wrapper
│   ├── server/finbot.js     # ticker detection, quote fetch, Groq call
│   ├── src/
│   │   ├── App.tsx          # chat UI, price card, suggestions
│   │   └── styles.css
│   ├── vite.config.js       # dev server mirrors /api/chat
│   └── package.json
└── README.md
```

## Run locally

```bash
cd web
npm install
GROQ_API_KEY=gsk_your_key npm run dev
```

Without a key the price path still works; general questions return a clear
“key not configured” message.

```bash
npm run build      # production build → dist/
```

## Deploy on Vercel

| Setting | Value |
| :--- | :--- |
| **Root Directory** | `kodbud/04-finbot-ai-chatbot/web` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |
| **Environment variable** | `GROQ_API_KEY` = your Groq key |

Get a key at [console.groq.com](https://console.groq.com). Add it under
**Project → Settings → Environment Variables**, then redeploy.

## ⚠️ Disclaimer

Educational demo, not investment advice. Quotes are delayed and the model can be
wrong; verify anything important.
