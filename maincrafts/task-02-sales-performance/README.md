# 📈 Task 02 — Sales Performance: PostgreSQL → Power BI

A full analytics pipeline: raw sales data is normalised into related tables in
PostgreSQL, joined and aggregated with SQL, cross-checked with Excel pivots and
delivered as a KPI dashboard.

> Maincrafts Data Analytics & BI Internship · Task 02 · April 2026

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white)
![Excel](https://img.shields.io/badge/Excel-217346?style=flat-square&logo=microsoftexcel&logoColor=white)
![Power BI](https://img.shields.io/badge/Power%20BI-F2C811?style=flat-square&logo=powerbi&logoColor=black)

---

![Sales performance dashboard](screenshots/dashboard.png)

## 📌 KPIs on the dashboard

| Total sales | Total profit | Profit margin | Total customers |
| ---: | ---: | ---: | ---: |
| **8M** | **974K** | **12.56%** | **793** |

## 🔍 What the analysis found

- **West** leads sales by region, followed by East, Central and South.
- **Technology** and **Office Supplies** are the strongest profit categories;
  **Furniture** lags.
- Sales rise towards the end of the year — a clear seasonal peak from September to
  December.
- **Consumer** is the largest segment (51% of sales), ahead of Corporate (30%) and
  Home Office (18%).
- A short list of customers accounts for a large share of revenue — the dashboard
  ranks them.

## 🧱 Data model

The raw export was split into two related tables and rejoined in SQL:

```
customers (customer_id, customer_name, region, segment)
     │
     └──< orders (order_id, order_date, product_category, sales, profit, ...)
```

```sql
-- Sales by region
SELECT c.region, SUM(o.sales) AS total_sales
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
GROUP BY c.region;

-- Profit margin by category
SELECT product_category, SUM(profit) / SUM(sales) AS profit_margin
FROM orders
GROUP BY product_category;
```

## 📁 What's in this folder

| Path | Contents |
| :--- | :--- |
| `data/exported-sql-data.csv` | Final joined dataset exported from PostgreSQL |
| `sql/sales-performance.sql` | Joins, KPI and trend queries |
| `powerbi/sales-performance-dashboard.pbix` | KPI dashboard with slicers (date, segment, region, category) |
| `report/sales-performance-report.docx` | Full written report |
| `screenshots/dashboard.png` | Dashboard preview |
| `screenshots/sql/` | Query screenshots from pgAdmin |
| `screenshots/excel-pivot-analysis.png` | Excel pivot cross-check |
| `notes/learning-notes.docx` | SQL and process notes |

## 🛠 Dashboard elements

- KPI cards: sales, profit, margin, customers
- Sales by region (horizontal bar)
- Profit by product category (bar)
- Sales by month (line)
- Sales by segment (pie)
- Customer revenue table and date-range slider
