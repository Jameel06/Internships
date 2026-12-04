import pandas as pd

# -------------------------
# LOAD DATA
# -------------------------
def load_data():
    df = pd.read_csv("sales_data_sample.csv", encoding='latin1')
    return df

# -------------------------
# CLEAN DATA
# -------------------------
def clean_data(df):
    df = df.drop_duplicates()
    df = df.ffill()
    df['ORDERDATE'] = pd.to_datetime(df['ORDERDATE'])
    return df

# -------------------------
# KPIs
# -------------------------
def get_kpis(df):
    total_sales = df['SALES'].sum()
    total_orders = df['ORDERNUMBER'].nunique()
    avg_sales = df['SALES'].mean()
    return total_sales, total_orders, avg_sales

# -------------------------
# ANALYSIS FUNCTIONS
# -------------------------
def sales_trend(df):
    return df.groupby('ORDERDATE')['SALES'].sum()

def country_sales(df):
    return df.groupby('COUNTRY')['SALES'].sum().sort_values(ascending=False)

def product_sales(df):
    return df.groupby('PRODUCTLINE')['SALES'].sum()

def monthly_sales(df):
    return df.groupby('MONTH_ID')['SALES'].sum()

def correlation_data(df):
    return df[['SALES', 'QUANTITYORDERED', 'PRICEEACH']].corr()

def statistical_summary(df):
    return df.describe()
