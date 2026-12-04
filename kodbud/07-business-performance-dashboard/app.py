# ==========================================
# 📊 BUSINESS PERFORMANCE DASHBOARD
# ==========================================

import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# ==========================================
# 🎨 PAGE CONFIG
# ==========================================

st.set_page_config(
    page_title="Business Dashboard",
    layout="wide"
)

# ==========================================
# 📌 TITLE
# ==========================================

st.title("📊 Business Performance Dashboard")
st.markdown("### 📈 Data Science Internship Project (Medium Tasks)")

# ==========================================
# 📂 LOAD DATA
# ==========================================

df = pd.read_csv("business_performance_dataset.csv")

# ==========================================
# 🧹 DATA CLEANING
# ==========================================

df = df.drop_duplicates()
df = df.ffill()

# ==========================================
# 🎛 SIDEBAR FILTER
# ==========================================

st.sidebar.header("🔍 Filter Data")

if "Month" in df.columns:
    selected_month = st.sidebar.multiselect(
        "Select Month",
        options=df["Month"].unique(),
        default=df["Month"].unique()
    )
    df = df[df["Month"].isin(selected_month)]

# ==========================================
# 📊 KPI SECTION
# ==========================================

st.subheader("📌 Key Performance Indicators")

col1, col2, col3, col4 = st.columns(4)

col1.metric("💰 Total Revenue", f"{df['Revenue'].sum():,.0f}")
col2.metric("📉 Total Expenses", f"{df['Expenses'].sum():,.0f}")
col3.metric("📈 Total Profit", f"{df['Profit'].sum():,.0f}")
col4.metric("👥 Employees", f"{df['Employees'].max()}")

# ==========================================
# 📊 VISUALIZATIONS
# ==========================================

st.subheader("📊 Data Visualizations")

col1, col2 = st.columns(2)

# Revenue Trend
with col1:
    fig, ax = plt.subplots()
    ax.plot(df["Month"], df["Revenue"], marker='o')
    plt.xticks(rotation=45)
    ax.set_title("Revenue Trend")
    st.pyplot(fig)

# Profit Distribution
with col2:
    fig, ax = plt.subplots()
    ax.hist(df["Profit"], bins=10)
    ax.set_title("Profit Distribution")
    st.pyplot(fig)

# ==========================================
# 📊 SECOND ROW GRAPHS
# ==========================================

col3, col4 = st.columns(2)

# Expenses vs Profit
with col3:
    fig, ax = plt.subplots()
    ax.scatter(df["Expenses"], df["Profit"])
    ax.set_xlabel("Expenses")
    ax.set_ylabel("Profit")
    ax.set_title("Expenses vs Profit")
    st.pyplot(fig)

# Employees vs Revenue
with col4:
    fig, ax = plt.subplots()
    ax.scatter(df["Employees"], df["Revenue"])
    ax.set_xlabel("Employees")
    ax.set_ylabel("Revenue")
    ax.set_title("Employees vs Revenue")
    st.pyplot(fig)

# ==========================================
# 📊 CORRELATION HEATMAP
# ==========================================

st.subheader("📊 Correlation Analysis")

fig, ax = plt.subplots()
sns.heatmap(df.corr(numeric_only=True), annot=True, cmap="coolwarm", ax=ax)
st.pyplot(fig)

# ==========================================
# 📈 BUSINESS INSIGHT
# ==========================================

st.subheader("📈 Business Insights")

best_month = df.loc[df["Profit"].idxmax()]

st.success(f"""
🏆 Best Performing Month: {best_month['Month']}

💰 Highest Profit: {best_month['Profit']}

📊 This indicates strong business performance during this period.
""")

# ==========================================
# 📄 PROJECT DETAILS (IMPORTANT FOR INTERNSHIP)
# ==========================================

st.subheader("📄 Project Overview")

st.markdown("""
### 🎯 Objective
This project analyzes business performance data using Python and Streamlit.

### 🧹 Data Cleaning
- Removed duplicate records  
- Handled missing values using forward fill  

### 📊 Visualizations
- Revenue Trend (Line Chart)  
- Profit Distribution (Histogram)  
- Expenses vs Profit (Scatter Plot)  
- Employees vs Revenue (Scatter Plot)  

### 🔍 Correlation Analysis
- Identified relationships between revenue, expenses, and profit  

### 📈 Insights
- Determined the best performing month based on profit  

---

### 🛠 Tools Used
- Python  
- Pandas  
- Matplotlib  
- Seaborn  
- Streamlit  

---

### 💼 Outcome
This dashboard provides a clear understanding of business performance and supports data-driven decision making.
""")

# ==========================================
# 📂 DATA PREVIEW
# ==========================================

with st.expander("🔍 View Raw Data"):
    st.dataframe(df)
