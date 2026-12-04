# 📊 Finance Dashboard

A one-screen financial health check for a company: revenue, profit, customer
satisfaction and headcount across a full year.

> Kodbud Data Science & AI Internship · Task 06 · April 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![pandas](https://img.shields.io/badge/pandas-150458?style=flat-square&logo=pandas&logoColor=white)

---

## What it does

Loads `company_finance_data.csv` (12 months of company data) and presents:

- **Dataset preview** and shape
- **Statistical summary** of every numeric column
- **Key business metrics** — total revenue, total profit, best month, average margin
- **Revenue trend** across the year
- **Profit vs expenses** comparison
- **Customer satisfaction trend**
- **Employee growth**
- **Business insights** generated from the numbers
- **Missing-values check**

## Dataset

| Month | Revenue | Expenses | Profit | Employees | Satisfaction |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Jan | 50,000 | 30,000 | 20,000 | 10 | 78% |
| ... | ... | ... | ... | ... | ... |
| Dec | 85,000 | 47,000 | 38,000 | 16 | 93% |

The year shows steady growth: revenue rises ~70% and satisfaction climbs from 78%
to 93%.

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

- `easy_tasks.py` — the practice script from the first task: loads the seaborn
  `tips` dataset, prints exploration and summary statistics, and draws bar, line
  and pie charts. Run with `python easy_tasks.py`.
- `notes/internship-task-notes.docx` — internship notes on pandas, cleaning and
  visualisation.
