import streamlit as st
import matplotlib.pyplot as plt
import seaborn as sns
import model

# -------------------------
# PAGE CONFIG
# -------------------------
st.set_page_config(page_title="Sales Dashboard", layout="wide")

# -------------------------
# LOAD DATA
# -------------------------
df = model.load_data()
df = model.clean_data(df)

# -------------------------
# SIDEBAR FILTERS
# -------------------------
st.sidebar.header("🔎 Filters")

country_filter = st.sidebar.multiselect(
    "Select Country",
    df['COUNTRY'].unique(),
    default=df['COUNTRY'].unique()
)

product_filter = st.sidebar.multiselect(
    "Select Product Line",
    df['PRODUCTLINE'].unique(),
    default=df['PRODUCTLINE'].unique()
)

# Apply filters
df = df[
    (df['COUNTRY'].isin(country_filter)) &
    (df['PRODUCTLINE'].isin(product_filter))
]

# -------------------------
# TITLE
# -------------------------
st.title("📊 Sales Performance Dashboard")
st.markdown("### Real-world Sales Analysis | Data Science Project")

# -------------------------
# KPIs (IN COLUMNS)
# -------------------------
total_sales, total_orders, avg_sales = model.get_kpis(df)

col1, col2, col3 = st.columns(3)

col1.metric("💰 Total Sales", f"${total_sales:,.0f}")
col2.metric("📦 Total Orders", total_orders)
col3.metric("📊 Avg Sales", f"${avg_sales:,.2f}")

st.markdown("---")

# -------------------------
# SALES TREND
# -------------------------
col1, col2 = st.columns(2)

with col1:
    st.subheader("📈 Sales Trend Over Time")
    trend = model.sales_trend(df)

    fig, ax = plt.subplots()
    trend.plot(ax=ax)
    ax.set_xlabel("Date")
    ax.set_ylabel("Sales")
    st.pyplot(fig)

with col2:
    st.subheader("📅 Monthly Sales")
    monthly = model.monthly_sales(df)

    fig, ax = plt.subplots()
    monthly.plot(marker='o', ax=ax)
    st.pyplot(fig)

st.markdown("---")

# -------------------------
# COUNTRY + PRODUCT
# -------------------------
col1, col2 = st.columns(2)

with col1:
    st.subheader("🌍 Top Countries by Sales")
    country = model.country_sales(df)

    fig, ax = plt.subplots()
    country.head(10).plot(kind='bar', ax=ax)
    st.pyplot(fig)

with col2:
    st.subheader("🛍️ Product Line Performance")
    product = model.product_sales(df)

    fig, ax = plt.subplots()
    product.plot(kind='barh', ax=ax)
    st.pyplot(fig)

st.markdown("---")

# -------------------------
# CORRELATION
# -------------------------
st.subheader("🔥 Correlation Analysis")

corr = model.correlation_data(df)

fig, ax = plt.subplots()
sns.heatmap(corr, annot=True, ax=ax)
st.pyplot(fig)

st.markdown("---")

# -------------------------
# INSIGHTS (DYNAMIC)
# -------------------------
st.subheader("💡 Key Business Insights")

st.success(f"""
• Total Revenue Generated: ${total_sales:,.0f}  
• Top Country: {model.country_sales(df).idxmax()}  
• Best Product Line: {model.product_sales(df).idxmax()}  
• Peak Sales Month: {model.monthly_sales(df).idxmax()}  
• Strong relationship between Quantity Ordered and Sales  
""")

st.markdown("---")

# -------------------------
# STATISTICS
# -------------------------
st.subheader("📊 Statistical Summary")

st.dataframe(model.statistical_summary(df))

# -------------------------
# DOWNLOAD BUTTON
# -------------------------
st.download_button(
    "⬇ Download Clean Data",
    df.to_csv(index=False),
    "clean_data.csv"
)