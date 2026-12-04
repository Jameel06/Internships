# 📊 Pulse — Business Performance Dashboard

Five years of business performance across four regions and four product categories,
as a filterable dashboard. Every KPI, chart and insight recalculates on the current
slice — no server, no spreadsheet formulas.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-charts-22b5bf?style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=flat-square&logo=vercel&logoColor=white)

> Kodbud Data Science & AI Internship · Task 07 · rebuilt for the web

**Live app:** [Open Pulse ↗](https://businessperformancedashboard-ten.vercel.app/)

---

## Overview

The dataset is 968 monthly records (2021-01 → 2025-12), each with a region, a product
category, revenue, expenses, profit, headcount, satisfaction, marketing spend, orders
and return rate. The dashboard turns that into a sliceable BI view.

**All data**

| Metric | Value |
| :--- | ---: |
| Rows | 968 |
| Months | 60 |
| Regions | 4 (East, North, South, West) |
| Categories | 4 (Clothing, Electronics, Furniture, Groceries) |
| Revenue | ₹13.79 Cr |
| Profit | ₹3.81 Cr |
| Net margin | 27.6% |
| Orders | 97,481 |

## Features

- **Year filter** — all years or 2021–2025
- **Region and category chips** — multi-select, at least one stays selected
- **Live KPIs** — revenue, profit, net margin, orders, CSAT and marketing ROI
- **Revenue & profit over time** — area + line, follows the slice
- **Profit by category** — coloured bars, best category called out
- **Revenue share by region** — donut with a legend and percentages
- **Marketing spend vs profit** — scatter, one dot per row, coloured by category
- **Computed insights** — best month, leading region, profit engine, marketing ROI
- **Recent rows table** — the 12 newest matching records
- **CSV export** — downloads exactly the filtered slice
- Reset button, row counter, loading and error states, mobile layout

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Charts | Recharts (area, bar, pie, scatter) |
| Data | CSV from `/data/business.csv`, parsed in the browser |
| Hosting | Vercel static build |

## Project structure

```
07-business-performance-dashboard/
├── data/
│   └── business_performance_dataset.csv   # source data
├── notes/
│   └── internship-task-notes.docx
├── web/
│   ├── public/data/business.csv           # served copy
│   ├── src/
│   │   ├── App.tsx                        # filters, charts, insights, table
│   │   ├── data.ts                        # types, colours, formatting, CSV parser
│   │   └── styles.css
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
| **Root Directory** | `kodbud/07-business-performance-dashboard/web` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |

No environment variables required.
