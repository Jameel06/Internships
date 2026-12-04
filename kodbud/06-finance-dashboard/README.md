# 📈 Ledger — Company Finance Dashboard

Twelve months of company finance — revenue, expenses, profit, margin, headcount and
customer satisfaction — as an interactive dashboard with computed insights.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-charts-22b5bf?style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=flat-square&logo=vercel&logoColor=white)

> Kodbud Data Science & AI Internship · Task 06 · rebuilt for the web

**Live app:** [Open Ledger ↗](https://finance-dashboard-sable-six.vercel.app/)

---

## Overview

A small finance team's monthly ledger, turned into a decision surface. The app loads
the original CSV, computes margins and period totals in the browser, and writes its
own observations — so the reader does not have to do the arithmetic.

**Full year at a glance**

| Metric | Value |
| :--- | ---: |
| Revenue | ₹8,08,000 |
| Expenses | ₹4,64,000 |
| Profit | ₹3,44,000 |
| Net margin | 42.6% |
| Average satisfaction | 85.2% |
| Headcount growth | 10 → 16 |

## Features

- **Period switch** — full year, H1 or H2; every KPI, chart and insight recalculates
- **Four KPI cards** — revenue, profit, net margin, average CSAT
- **Revenue vs expenses** area chart with a dashed expense line
- **Profit by month** bar chart with the best month called out
- **Margin & CSAT** dual-axis chart (different scales, same timeline)
- **Computed insights** — growth, best month, satisfaction peak, margin range
- **Monthly ledger table** with CSAT bars and sticky header
- Loading and error states; responsive down to phone width

## What the data shows

- Revenue grows from ₹50,000 to ₹85,000 — **+70%** over the year.
- Profit grows faster than revenue, from ₹20,000 to ₹38,000 (**+90%**).
- Margin stays between **38.5% and 44.7%** — profitable every month, no loss month.
- Satisfaction rises with headcount (10 → 16), peaking at **93%** in December.

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Charts | Recharts |
| Data | CSV fetched from `/data/company.csv` and parsed client-side |
| Hosting | Vercel static build |

## Project structure

```
06-finance-dashboard/
├── data/
│   └── company_finance_data.csv   # source data
├── notes/
│   └── internship-task-notes.docx
├── public/data/company.csv        # served copy
├── src/
│   ├── App.tsx                    # dashboard, period switch, insights
│   ├── csv.ts                     # quote-aware CSV parser
│   └── styles.css
├── package.json
├── vercel.json
└── README.md
```

## Run locally

```bash
npm install
npm run dev
```

```bash
npm run build      # production build → dist/
```

## Deploy on Vercel

| Setting | Value |
| :--- | :--- |
| **Root Directory** | `kodbud/06-finance-dashboard` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |

No environment variables required.
