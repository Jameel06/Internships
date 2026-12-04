import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Page Title
st.title("📊 Company Financial Analysis Dashboard")

# Load Dataset
df = pd.read_csv("company_finance_data.csv")

# Show Dataset
st.subheader("📁 Dataset Preview")
st.write(df)

# Shape
st.subheader("📏 Dataset Shape")
st.write(df.shape)

# Statistical Summary
st.subheader("📊 Statistical Summary")
st.write(df.describe())

# ===============================
# KPI SECTION
# ===============================
st.subheader("📌 Key Business Metrics")

total_revenue = df["Revenue"].sum()
total_profit = df["Profit"].sum()
avg_satisfaction = df["Customer_Satisfaction (%)"].mean()

st.write(f"💰 Total Revenue: ₹{total_revenue}")
st.write(f"📈 Total Profit: ₹{total_profit}")
st.write(f"⭐ Avg Customer Satisfaction: {avg_satisfaction:.2f}%")

# ===============================
# VISUALIZATIONS
# ===============================

# Revenue Trend
st.subheader("📈 Revenue Trend")
fig1, ax1 = plt.subplots()
ax1.plot(df["Month"], df["Revenue"], marker='o')
ax1.set_title("Monthly Revenue")
st.pyplot(fig1)

# Profit vs Expenses
st.subheader("📊 Profit vs Expenses")
fig2, ax2 = plt.subplots()
df.set_index("Month")[["Profit", "Expenses"]].plot(kind="bar", ax=ax2)
st.pyplot(fig2)

# Customer Satisfaction
st.subheader("⭐ Customer Satisfaction Trend")
fig3, ax3 = plt.subplots()
ax3.plot(df["Month"], df["Customer_Satisfaction (%)"], marker='o', color='green')
st.pyplot(fig3)

# Employees Growth
st.subheader("👥 Employee Growth")
fig4, ax4 = plt.subplots()
ax4.plot(df["Month"], df["Employees"], marker='o', color='orange')
st.pyplot(fig4)

# ===============================
# BUSINESS INSIGHTS
# ===============================
st.subheader("🧠 Business Insights")

best_month = df.loc[df["Profit"].idxmax(), "Month"]
st.write(f"🏆 Highest Profit Month: {best_month}")

st.write("📌 Observation: Revenue and profit are steadily increasing, indicating business growth.")

# ===============================
# MISSING VALUES
# ===============================
st.subheader("🧪 Missing Values Check")
st.write(df.isnull().sum())