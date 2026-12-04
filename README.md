<div align="center">

# 🎓 Internship Projects

**Two internships · 10 projects · Data Analytics, Business Intelligence & Applied AI**

[![Kodbud](https://img.shields.io/badge/Kodbud-Data%20Science%20%26%20AI-0f766e?style=flat-square)](#-kodbud--data-science--ai)
[![Maincrafts](https://img.shields.io/badge/Maincrafts-Data%20Analytics%20%26%20BI-1d4ed8?style=flat-square)](#-maincrafts--data-analytics--bi)
[![Python](https://img.shields.io/badge/Python-3.x-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![Vercel](https://img.shields.io/badge/Vercel-web%20apps-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)
[![Power BI](https://img.shields.io/badge/Power%20BI-dashboards-F2C811?style=flat-square&logo=powerbi&logoColor=black)](https://powerbi.microsoft.com/)

</div>

---

## 📖 About this repository

This repository collects the work I completed during two internships, organised by
programme and then by task. Every project folder is self-contained: source code,
data and its own README with what it does and how to run or deploy it.

| Programme | Focus | Period | Projects |
| :--- | :--- | :--- | :---: |
| **Kodbud** | Data Science & AI — React, TypeScript, machine learning, LLM apps | Mar – Apr 2026 | 8 |
| **Maincrafts** | Data Analytics & Business Intelligence — Excel, SQL, Power BI | Apr 2026 | 2 |

---

## 🧪 Kodbud — Data Science & AI

Eight standalone web builds, from classic ML models to LLM-powered assistants.
**[Browse the programme →](kodbud/)**

| # | Project | Live app | What it does | Stack |
| :-: | :--- | :---: | :--- | :--- |
| 01 | [Stock Price Predictor](kodbud/01-stock-price-predictor/) | [Open ↗](https://stockpricepredictor.vercel.app/) | Forecasts a stock's closing price 10 days ahead from 10 years of history | React · TypeScript · Vercel Function |
| 02 | [Financial Sentiment Analyzer](kodbud/02-financial-sentiment-analyzer/) | [Open ↗](https://financialsentimentanalyzer.vercel.app/) | Classifies financial news as bullish or bearish with an explainable score | React · TypeScript |
| 03 | [Spam Message Classifier](kodbud/03-spam-message-classifier/) | [Open ↗](https://spammessageclassifier.vercel.app/) | Detects spam SMS with a confidence score and an "uncertain" band | React · Naive Bayes |
| 04 | [FinBot — AI Finance Chatbot](kodbud/04-finbot-ai-chatbot/) | [Open ↗](https://finbotaichatbot.vercel.app/) | Finance Q&A chatbot with live stock prices in Indian market context | React · Groq · Vercel Function |
| 05 | [FinChat — Voice Assistant](kodbud/05-finchat-voice-assistant/) | [Open ↗](https://finchat-voice-assistant.vercel.app/) | Talk to a finance assistant and hear the answers spoken back | React · Web Speech API · Groq |
| 06 | [Finance Dashboard](kodbud/06-finance-dashboard/) | [Open ↗](https://finance-dashboard-sable-six.vercel.app/) | Year-at-a-glance revenue, profit, satisfaction and headcount dashboard | React · Recharts · CSV |
| 07 | [Business Performance Dashboard](kodbud/07-business-performance-dashboard/) | [Open ↗](https://businessperformancedashboard-ten.vercel.app/) | Region and category performance with KPIs, filters and insights | React · Recharts · CSV |
| 08 | [Sales Performance Dashboard](kodbud/08-sales-performance-dashboard/) | [Open ↗](https://salesperformancedashboard.vercel.app/) | 10M+ in sales analysed by month, country and product line | React · Recharts · CSV |

## 📊 Maincrafts — Data Analytics & BI

An end-to-end analytics workflow: clean the data in Excel, query it in SQL, model it
and present it in Power BI.
**[Browse the programme →](maincrafts/)**

| # | Task | What it does | Tools |
| :-: | :--- | :--- | :--- |
| 01 | [Business Insights — Superstore](maincrafts/task-01-business-insights/) | Analyses 9,994 Superstore orders for regional, category and discount insights | Excel · SQL · Power BI |
| 02 | [Sales Performance — PostgreSQL → Power BI](maincrafts/task-02-sales-performance/) | Normalises raw sales into SQL tables, joins them and builds a KPI dashboard (8M sales, 12.56% margin) | PostgreSQL · Excel · Power BI |

---

## 🗂 Repository layout

```
Internships/
├── kodbud/                     # Data Science & AI internship
│   ├── 01-stock-price-predictor/
│   ├── 02-financial-sentiment-analyzer/
│   ├── 03-spam-message-classifier/
│   ├── 04-finbot-ai-chatbot/
│   ├── 05-finchat-voice-assistant/
│   ├── 06-finance-dashboard/
│   ├── 07-business-performance-dashboard/
│   └── 08-sales-performance-dashboard/
└── maincrafts/                 # Data Analytics & BI internship
    ├── task-01-business-insights/
    │   ├── data/  sql/  powerbi/  report/  screenshots/  notes/
    └── task-02-sales-performance/
        ├── data/  sql/  powerbi/  report/  screenshots/  notes/
```

Each project contains its own `README.md`. Anything that needs an API key reads it
from a `.env` file; no secrets are committed.

---

## ▶️ Running a Kodbud app locally

```bash
cd kodbud/<project-folder>/web
npm install
npm run dev
```

Apps that call an LLM also need a free [Groq API key](https://console.groq.com/keys)
as a local environment variable or a Vercel Project Environment Variable:

```env
GROQ_API_KEY=your_key_here npm run dev
```

Each Kodbud project has its own Vercel deployment. Dashboard projects 06–08 require
no environment variables; their CSV data is bundled as static assets. Projects 04–05
require `GROQ_API_KEY` in Vercel.

## ▶️ Opening a Maincrafts task

- **Reports** — open the `.docx` in `report/`.
- **Dashboards** — open the `.pbix` in Power BI Desktop.
- **SQL** — run the scripts in `sql/` against the provided data.
- **Screenshots** — preview the dashboards without opening Power BI.

---

<div align="center">

**Mohd Jameel** · MBA (Finance) · [GitHub profile](https://github.com/Jameel06)

</div>
