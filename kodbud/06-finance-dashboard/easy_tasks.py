
# STEP 1: GET A DATASET

import pandas as pd
# Load dataset from online
url = "https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv"
df = pd.read_csv(url)
print("Dataset Loaded Successfully")

# TASK 1: LOAD & EXPLORE DATASET

# Show first 5 rows
print("\nFirst 5 rows:")
print(df.head())
# Show shape (rows, columns)
print("\nShape of dataset:")
print(df.shape)
# Show column names
print("\nColumns:")
print(df.columns)
# Statistical summary
print("\nStatistical Summary:")
print(df.describe())

# TASK 2: DATA SUMMARY & STATISTICS

# Mean
print("\nMean:")
print(df.mean(numeric_only=True))
# Median
print("\nMedian:")
print(df.median(numeric_only=True))
# Max
print("\nMaximum values:")
print(df.max(numeric_only=True))
# Min
print("\nMinimum values:")
print(df.min(numeric_only=True))

# TASK 3: DATA VISUALIZATION

import matplotlib.pyplot as plt
import seaborn as sns

# Bar chart
sns.barplot(x='day', y='total_bill', data=df)
plt.title("Total Bill by Day")
plt.show()
# Line chart
df.groupby('day')['total_bill'].mean().plot(kind='line', marker='o')
plt.title("Average Bill per Day")
plt.show()
# Pie chart
df['day'].value_counts().plot(kind='pie', autopct='%1.1f%%')
plt.title("Distribution of Days")
plt.show()

# TASK 4: MISSING DATA

# Check missing values
print("\nMissing values:")
print(df.isnull().sum())