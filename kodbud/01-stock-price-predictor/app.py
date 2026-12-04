import streamlit as st
import yfinance as yf
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression

def predict_stock(stock_name):
    data = yf.download(stock_name, start="2015-01-01", end="2024-01-01")
    data.columns = data.columns.get_level_values(0)

    data = data[['Close']]
    data['Prediction'] = data['Close'].shift(-10)

    X = np.array(data.drop(['Prediction'], axis=1))[:-10]
    y = np.array(data['Prediction'])[:-10]

    model = LinearRegression()
    model.fit(X, y)

    x_future = data.drop(['Prediction'], axis=1).tail(10)
    x_future = np.array(x_future)

    prediction = model.predict(x_future)

    return prediction[-1], data

# UI
st.title("💰 AI Finance Dashboard - Stock Predictor")

stock = st.text_input("Enter Stock Symbol (e.g., RELIANCE.NS)")

if st.button("Predict"):
    if stock:
        price, data = predict_stock(stock)

        st.success(f"Predicted Price: ₹ {price:.2f}")

        fig, ax = plt.subplots()
        ax.plot(data['Close'])
        ax.set_title("Stock Price Trend")
        st.pyplot(fig)
    else:
        st.warning("Please enter a stock symbol")
