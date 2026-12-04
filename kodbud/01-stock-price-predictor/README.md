# 📈 Signal — 10-Day Stock Forecast

A transparent stock-price projection app: real daily closes, a least-squares model,
and a 10-session forecast you can inspect — no black box.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=flat-square&logo=vercel&logoColor=white)

> Kodbud Data Science & AI Internship · Task 01 · rebuilt for the web

**Live app:** [Open Signal ↗](https://stockpricepredictor.vercel.app/)

---

## What it does

1. Takes any Yahoo Finance ticker (`RELIANCE.NS`, `TCS.NS`, `^NSEI`, `AAPL`…).
2. A **serverless function** fetches daily closes for the chosen window.
3. The browser fits an OLS line to `close(t) → close(t + 10)`.
4. The model's 10-day target becomes a projection path, scored with **R²** so you can
   judge how much to trust it.

## Features

- Live market data through a Vercel function (no API key, no CORS problems)
- Presets for Reliance, TCS, Infosys, HDFC Bank, Nifty 50 and Apple
- 1 / 2 / 5 / 10-year analysis windows
- KPI cards: last close, 10-day target, expected move, fit quality
- Interactive price chart with the projection as a dashed line
- Day-by-day forecast table with % change
- Sanity clamp when a linear projection goes outside ±60%
- Responsive dark UI, keyboard-friendly form, clear error states

## How the model works

```
pairs   = (close[t], close[t + 10])
OLS     = slope, intercept   →  target = intercept + slope × lastClose
path[i] = lastClose + (target − lastClose) × i / 10
```

It is deliberately simple and honest: one feature, linear, daily closes only.
`R²` is shown next to the forecast because a high target with a low R² deserves
suspicion.

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Charts | Recharts |
| Data | Yahoo Finance chart endpoint, via `/api/quote` |
| Hosting | Vercel (static build + one serverless function) |

## Project structure

```
01-stock-price-predictor/
├── web/
│   ├── api/quote.js          # Vercel function → Yahoo proxy
│   ├── server/yahoo.js       # shared fetch + parsing
│   ├── src/
│   │   ├── App.tsx           # UI, chart, stats
│   │   ├── regression.ts     # OLS fit + projection
│   │   └── styles.css
│   ├── vite.config.js        # dev server mirrors /api/quote
│   └── package.json
└── README.md
```

## Run locally

```bash
cd web
npm install
npm run dev
```

The Vite dev server serves `/api/quote` itself, so no extra setup is needed.

```bash
npm run build     # production build → dist/
```

## Deploy on Vercel

Import the `Internships` repository and set:

| Setting | Value |
| :--- | :--- |
| **Root Directory** | `kodbud/01-stock-price-predictor/web` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |

No environment variables required.

## ⚠️ Disclaimer

Educational model, not investment advice. A single-feature linear fit cannot account
for news, volatility or regime changes.
