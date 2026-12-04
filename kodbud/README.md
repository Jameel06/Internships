<div align="center">

# 🧪 Kodbud — Data Science & AI Internship

**8 projects · React · TypeScript · Machine Learning · LLM applications**

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-LLM-f55036?style=flat-square)

</div>

---

## 📖 Overview

During this internship I worked through a progression of data-science tasks, starting
with exploratory analysis and dashboards, moving into classical machine learning,
and finishing with LLM-powered assistants. Each task lives in its own folder with
the source, data and a README. The delivered versions are standalone web apps that
can be deployed independently on Vercel.

## 🗺 The path through the internship

| # | Project | Live app | Theme | Key idea |
| :-: | :--- | :---: | :--- | :--- |
| 01 | [Stock Price Predictor](01-stock-price-predictor/) | [Open ↗](https://stockpricepredictor.vercel.app/) | Regression | Predict tomorrow's price from history with Linear Regression |
| 02 | [Financial Sentiment Analyzer](02-financial-sentiment-analyzer/) | [Open ↗](https://financialsentimentanalyzer.vercel.app/) | NLP | Turn news text into bullish / bearish signals with TF-IDF |
| 03 | [Spam Message Classifier](03-spam-message-classifier/) | [Open ↗](https://spammessageclassifier.vercel.app/) | NLP | Classify 5,572 SMS as spam or ham with a confidence band |
| 04 | [FinBot — AI Finance Chatbot](04-finbot-ai-chatbot/) | [Open ↗](https://finbotaichatbot.vercel.app/) | LLM | Chat about personal finance with live stock quotes |
| 05 | [FinChat — Voice Assistant](05-finchat-voice-assistant/) | [Open ↗](https://finchat-voice-assistant.vercel.app/) | LLM + voice | Speak a question, hear the answer read aloud |
| 06 | [Finance Dashboard](06-finance-dashboard/) | [Open ↗](https://finance-dashboard-sable-six.vercel.app/) | Analytics | Company KPIs and trends across 12 months |
| 07 | [Business Performance Dashboard](07-business-performance-dashboard/) | [Open ↗](https://businessperformancedashboard-ten.vercel.app/) | Analytics | 968 rows of regional business data, distilled into insights |
| 08 | [Sales Performance Dashboard](08-sales-performance-dashboard/) | [Open ↗](https://salesperformancedashboard.vercel.app/) | Analytics | 2,823 orders and 10M+ in sales, explored interactively |

## 🧰 Skills practised

- **Data handling** — pandas loading, cleaning, de-duplication, missing values, type conversion
- **Visualisation** — Recharts and responsive interactive dashboards
- **Classical ML** — TF-IDF, Logistic Regression, Naive Bayes, Linear Regression, train/test splits
- **LLM engineering** — Groq API, prompt design, context handling, speech-to-text and text-to-speech
- **Product thinking** — every task shipped as a usable web app, not just a notebook

## ▶️ Running any app locally

```bash
cd <project-folder>/web
npm install
npm run dev
```

The LLM projects (04, 05) additionally need a Groq key:

```env
GROQ_API_KEY=your_key_here npm run dev
```

## 📌 Notes

- Datasets are included where they are small enough to keep the project reproducible.
- Projects 01–08 are structured as separate Vercel deployments; each README lists
  its Root Directory and build settings.
- The models here are teaching builds: clear, small and explainable rather than tuned
  for production accuracy.
- `notes/` folders hold the learning notes written during the internship.
