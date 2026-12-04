# 🛒 Task 01 — Business Insights: Superstore

Analysing 9,994 Superstore orders to find where sales, profit and discounts actually
come from — cleaned in Excel, queried in SQL, presented in Power BI.

> Maincrafts Data Analytics & BI Internship · Task 01 · April 2026

![Excel](https://img.shields.io/badge/Excel-217346?style=flat-square&logo=microsoftexcel&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-analytics-336791?style=flat-square)
![Power BI](https://img.shields.io/badge/Power%20BI-F2C811?style=flat-square&logo=powerbi&logoColor=black)

---

![Superstore dashboard](screenshots/dashboard.png)

## 📌 Headline numbers

| Orders | Total sales | Total profit |
| ---: | ---: | ---: |
| 9,994 | ≈ 2.3M | ≈ 286K |

## 🔍 Questions and answers

| Question | Answer | So what |
| :--- | :--- | :--- |
| Which region generates the most sales? | **West**, then East, Central, South | West is the strongest market and the biggest revenue share |
| Which category is most profitable? | **Technology**, then Furniture, Office Supplies | Prioritise Technology; it carries the margin |
| Do discounts affect profit? | **Yes** — high discounts reduce profit, some orders turn negative | Cap discounting in weak categories |
| Who spends the most? | The report lists the top customers by revenue | Focus retention on the top accounts |

## 🧹 Process

1. **Inspect** the raw file for blanks, duplicates and wrong data types.
2. **Clean** in Excel: remove duplicates, fix date/number formats, check missing
   values in Customer Name, Region, Sales and Profit.
3. **Analyse** in SQL — region sales, category profit, monthly trend, discount vs
   average profit, top customers.
4. **Visualise** in Power BI: regional bar chart, monthly trend, category pie,
   customer table with sales/profit.
5. **Report** the findings in `report/business-insight-report.docx`.

### SQL highlights

```sql
-- Regional sales
SELECT region, SUM(sales) AS total_sales
FROM sales
GROUP BY region
ORDER BY total_sales DESC;

-- Does discounting hurt?
SELECT discount, AVG(profit) AS avg_profit
FROM sales
GROUP BY discount
ORDER BY discount;
```

## 📁 What's in this folder

| Path | Contents |
| :--- | :--- |
| `data/raw-superstore.csv` | Original 9,994-row dataset |
| `data/clean-superstore.csv` | Cleaned dataset used for analysis |
| `data/superstore.xlsx` | Excel workbook with cleaning and pivots |
| `sql/superstore-analysis.sql` | The five analysis queries |
| `powerbi/superstore-dashboard.pbix` | Interactive Power BI dashboard |
| `report/business-insight-report.docx` | Written report with findings and recommendations |
| `report/task-brief.pdf` | Original task brief |
| `screenshots/` | Dashboard and table exports |
| `notes/learning-notes.docx` | Step-by-step learning notes |
