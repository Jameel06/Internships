# 📊 Sales Performance Dashboard

Explore 2,823 orders and **₹10M+ in sales** by month, country and product line —
with KPIs, correlation analysis and a downloadable dataset.

> Kodbud Data Science & AI Internship · Task 08 · April 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![pandas](https://img.shields.io/badge/pandas-150458?style=flat-square&logo=pandas&logoColor=white)

---

## What it does

- **KPI cards** — total sales, unique orders, average order value
- **Sales trend over time** — daily line chart
- **Monthly sales** — seasonality at a glance
- **Top countries by sales** — ranked bar chart
- **Product line performance** — which lines carry revenue
- **Correlation analysis** — sales vs quantity vs price
- **Key business insights** written from the results
- **Statistical summary** and CSV download of the cleaned data

## Dataset

`sales_data_sample.csv` — the classic Sample Sales Data set:

| Fact | Value |
| :--- | :--- |
| Rows | 2,823 orders |
| Period | 2003 – 2005 |
| Total sales | ≈ 10,032,629 |
| Fields | order, customer, country, product line, quantity, price, deal size |

`model.py` holds the reusable pipeline: load (`latin1` encoding), de-duplicate,
forward-fill, parse `ORDERDATE`, then expose KPI and grouping functions.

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

## What I took away

The interesting part of this task was separating **loading, cleaning, metrics and
charts** into functions instead of one long script. That structure is what makes
the dashboard easy to extend — and it mirrors how the later Maincrafts work used
SQL to do the same grouping before visualising it.
