<div align="center">

# 📊 Maincrafts — Data Analytics & BI Internship

**From raw CSV to a decision-ready Power BI dashboard: Excel → SQL → Power BI**

![Excel](https://img.shields.io/badge/Excel-217346?style=flat-square&logo=microsoftexcel&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white)
![Power BI](https://img.shields.io/badge/Power%20BI-F2C811?style=flat-square&logo=powerbi&logoColor=black)

</div>

---

## 📖 Overview

Two analytics tasks completed during the Maincrafts internship. Both follow the
same professional workflow: **clean in Excel → model and query in SQL → visualise
in Power BI → write up the insights**.

| # | Task | Dataset | Deliverables |
| :-: | :--- | :--- | :--- |
| 01 | [Business Insights — Superstore](task-01-business-insights/) | 9,994 orders | Clean data, SQL analysis, Power BI dashboard, business insight report |
| 02 | [Sales Performance](task-02-sales-performance/) | Orders + customers, split into tables | PostgreSQL schema, joins, Excel pivot, Power BI KPI dashboard |

## 🧠 The questions each task answers

**Task 01 — Superstore**
- Which region sells the most?
- Which category is most profitable?
- Do discounts hurt profit?
- Who are the top customers?

**Task 02 — Sales performance**
- What are the headline KPIs (sales, profit, margin, customers)?
- How does performance vary by region, category and segment?
- What is the monthly sales trend?
- Who are the top 5 customers?

## 🗂 Layout

```
maincrafts/
├── task-01-business-insights/
│   ├── data/          raw, cleaned CSV + Excel workbook
│   ├── sql/           analysis queries
│   ├── powerbi/       .pbix dashboard
│   ├── report/        business insight report + task brief
│   ├── screenshots/   dashboard and table exports
│   └── notes/         learning notes
└── task-02-sales-performance/
    ├── data/          exported joined dataset
    ├── sql/           schema, joins, KPI queries
    ├── powerbi/       .pbix dashboard
    ├── report/        sales performance report
    ├── screenshots/   dashboard, SQL queries, Excel pivot
    └── notes/         learning notes
```

## 🛠 Tools used

| Tool | Role |
| :--- | :--- |
| Microsoft Excel | Data cleaning, pivot tables, quick checks |
| PostgreSQL | Normalised tables, joins, aggregation queries |
| Power BI Desktop | Data model, DAX measures, interactive dashboards |
| Word / PDF | Written reports and task documentation |

> The `.pbix` files open in Power BI Desktop. Screenshots are included so the
> dashboards can be reviewed without it.
