# 🛒 Compass — Sales Performance Dashboard

Three years of order lines from the classic sample sales dataset, rebuilt as a
filterable web dashboard.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-charts-22b5bf?style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=flat-square&logo=vercel&logoColor=white)

> Kodbud Data Science & AI Internship · Task 08 · rebuilt for the web

**Live app:** [Open Compass ↗](https://salesperformancedashboard.vercel.app/)

---

## Overview

The original Streamlit task analysed 2,823 order lines across 19 countries, seven
product lines and 2003–2005. This version keeps the analysis, but moves it into a
standalone React application: the CSV is served as a static asset, parsed in the
browser and aggregated client-side.

**Full dataset**

| Metric | Value |
| :--- | ---: |
| Order lines | 2,823 |
| Unique orders | 307 |
| Customers | 92 |
| Countries | 19 |
| Period | 2003–2005 |
| Sales | $10,032,629 |
| Units sold | 99,067 |

## Features

- **Year filter** — all data, 2003, 2004 or 2005
- **Product-line and country filters** — multi-select checkboxes
- **Live KPI cards** — net sales, orders, average order value and units
- **Monthly revenue** area chart with peak month
- **Deal-size mix** donut chart
- **Top countries** ranked revenue chart
- **Product-line performance** ranked revenue chart
- **Correlation matrix** for sales, quantity, unit price and MSRP
- **Top customers** ranked by revenue
- **Computed insights** — leading market, product line, peak month and correlation
- **Recent order-line table** with status badges
- **Download slice** button for the active filtered dataset
- Reset button, loading/error states and responsive mobile layout

## What the data shows

- The USA is the largest market at approximately **$3.63M**, or 36% of sales.
- **Classic Cars** is the largest product line at approximately **$3.92M**.
- November 2004 is the peak month at approximately **$1.09M**.
- Unit price and MSRP have the strongest relationship in the selected variables
  (**r ≈ 0.67**); quantity is nearly independent of unit price.

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Charts | Recharts (area, bar and pie) |
| Data | CSV from `/data/sales.csv`, parsed in the browser |
| Hosting | Vercel static build |

## Project structure

```
08-sales-performance-dashboard/
├── data/
│   └── sales_data_sample.csv       # source data
├── notes/
│   └── internship-task-notes.docx
├── web/
│   ├── public/data/sales.csv       # served copy
│   ├── src/
│   │   ├── App.tsx                 # filters, charts, insights and table
│   │   ├── data.ts                 # types, parser, correlations and CSV export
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
| **Root Directory** | `kodbud/08-sales-performance-dashboard/web` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |

No environment variables are required.
