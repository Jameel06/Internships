# 📈 Stock Price Predictor

A Streamlit app that downloads a stock's price history and forecasts its closing
price **10 days ahead** using Linear Regression.

> Kodbud Data Science & AI Internship · Task 01 · March 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white)

---

## What it does

1. Takes a ticker symbol (e.g. `RELIANCE.NS`, `TCS.NS`).
2. Downloads daily prices from **2015 to 2024** with `yfinance`.
3. Builds a supervised learning problem: the closing price today predicts the close
   **10 trading days later**.
4. Fits a `LinearRegression` model on that shifted series.
5. Predicts the next 10 days and shows the final forecast price alongside the
   historical trend chart.

## Features

- Simple one-field interface — enter a symbol, press **Predict**
- Forecast price in the stock's own currency, to two decimals
- Historical close-price chart for context
- Works with any Yahoo Finance symbol, including Indian NSE tickers

## Tech stack

| Layer | Tool |
| :--- | :--- |
| UI | Streamlit |
| Data | yfinance, pandas, NumPy |
| Model | scikit-learn `LinearRegression` |
| Charts | Matplotlib |

## Run it

```bash
pip install -r requirements.txt
streamlit run app.py
```

## How it works, in code

```python
data["Prediction"] = data["Close"].shift(-10)          # target = close 10 days later
X = np.array(data.drop(["Prediction"], axis=1))[:-10]
y = np.array(data["Prediction"])[:-10]

model = LinearRegression().fit(X, y)
prediction = model.predict(np.array(data["Close"].tail(10)))
```

## ⚠️ Limitations

This is a learning exercise, not a trading system. It uses a single feature
(past close) and assumes a linear relationship, so it cannot capture news,
volatility or market regime changes. Treat the output as an illustration of the
ML workflow — data → target → fit → predict — not as investment advice.
