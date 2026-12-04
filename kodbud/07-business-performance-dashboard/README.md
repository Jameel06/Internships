# 📈 Business Performance Dashboard

An interactive dashboard over 968 rows of business data — revenue, profit, regions,
product categories and satisfaction, with correlation analysis and plain-language
insights.

> Kodbud Data Science & AI Internship · Task 07 · April 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![seaborn](https://img.shields.io/badge/seaborn-charts-4c72b0?style=flat-square)

---

## What it does

On launch the app reads `business_performance_dataset.csv` (968 rows), cleans it
and renders:

- **KPI cards** — total revenue, profit, orders and average satisfaction
- **Interactive charts** — revenue by month, profit by region, category mix,
  marketing spend vs orders
- **Correlation heatmap** — which numeric columns move together
- **Business insights** — short written takeaways from the data
- **Project overview** and a raw-data expander for auditing

## Dataset

| Column | Meaning |
| :--- | :--- |
| `Date`, `Month` | Reporting period |
| `Region` | East / West / North / South |
| `Product_Category` | Furniture, Technology, Office Supplies |
| `Revenue`, `Expenses`, `Profit` | Financials |
| `Employees` | Headcount |
| `Customer_Satisfaction (%)` | Satisfaction score |
| `Marketing_Spend`, `Orders`, `Return_Rate (%)` | Operations |

## Tech stack

| Layer | Tool |
| :--- | :--- |
| UI | Streamlit |
| Data | pandas |
| Charts | Matplotlib, seaborn |

## Run it

```bash
pip install -r requirements.txt
streamlit run app.py
```

## Also in this folder

- `analysis.py` — the static analysis script behind the dashboard: loads and cleans
  the data, then draws bar, histogram, scatter and heatmap figures. Run with
  `python analysis.py`.
- `notes/data-science-notes.docx` — pandas and visualisation notes from the
  internship.
