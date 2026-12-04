# 💰 FinBot — AI Finance Chatbot

An AI finance assistant that answers personal-finance questions in simple language
and can pull **live stock prices** for Indian companies.

> Kodbud Data Science & AI Internship · Task 04 · March 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-LLM-f55036?style=flat-square)

**[🚀 Live demo](https://finbot-mohdjameel.streamlit.app/)**

---

## What it does

- Answers questions about **mutual funds & SIPs**, budgeting, tax basics, PPF/NPS,
  fixed deposits, insurance and stock-market concepts.
- Uses an LLM (Groq · `llama-3.1-8b-instant`), so replies are generated rather than
  matched from a rule table.
- Detects questions about a stock and fetches the **current price** through
  `yfinance` — TCS, Infosys, Reliance, HDFC Bank, ICICI and more.
- Keeps conversation context, so follow-up questions work.
- Always writes in an Indian context (₹, NSE/BSE, SEBI, RBI, GST) and adds an
  investment disclaimer.

## How the live-price lookup works

`chatbot.py` keeps a map of company names to Yahoo Finance tickers:

```python
STOCK_MAP = {"tcs": "TCS.NS", "reliance": "RELIANCE.NS", "hdfc": "HDFCBANK.NS", ...}
```

When a message mentions one of them, the app fetches the latest quote and feeds it
into the prompt as live context before the LLM answers.

## Tech stack

| Layer | Tool |
| :--- | :--- |
| UI | Streamlit |
| LLM | Groq API — `llama-3.1-8b-instant` |
| Market data | Yahoo Finance (`yfinance`) |
| Config | `python-dotenv` |

## Run it

```bash
pip install -r requirements.txt
```

Create a `.env` file in this folder:

```env
GROQ_API_KEY=your_groq_key_here
```

Then:

```bash
streamlit run app.py
```

## Configuration notes

- The model is deliberately capped at short answers for a chat-style flow.
- If the key is missing the app cannot answer — there is no offline fallback.
- `.env` is git-ignored; never commit real keys.

## ⚠️ Disclaimer

Built for educational purposes. It is **not** financial advice and should not be
used to make investment decisions.
