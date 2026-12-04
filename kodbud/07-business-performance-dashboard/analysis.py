# ================================
# 📊 DATA SCIENCE MEDIUM TASKS
# ================================

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# ================================
# 1. LOAD DATA
# ================================

df = pd.read_csv("business_performance_dataset.csv")

print("🔹 First 5 Rows:\n", df.head())
print("\n🔹 Dataset Info:\n")
print(df.info())

# ================================
# 2. DATA CLEANING
# ================================

print("\n🧹 DATA CLEANING")

# Check duplicates
duplicates = df.duplicated().sum()
print(f"Duplicate Rows: {duplicates}")

# Remove duplicates
df = df.drop_duplicates()

# Check missing values
missing_values = df.isnull().sum()
print("\nMissing Values:\n", missing_values)

# Fill missing values (forward fill)
df.fillna(method='ffill', inplace=True)

print("✅ Data Cleaning Completed")

# ================================
# 3. MULTIPLE VISUALIZATIONS
# ================================

print("\n📊 CREATING VISUALIZATIONS")

# 1. Bar Chart
plt.figure()
plt.bar(df["Month"], df["Revenue"])
plt.title("Monthly Revenue")
plt.xticks(rotation=45)
plt.show()

# 2. Histogram
plt.figure()
plt.hist(df["Profit"], bins=10)
plt.title("Profit Distribution")
plt.show()

# 3. Scatter Plot
plt.figure()
plt.scatter(df["Expenses"], df["Profit"])
plt.xlabel("Expenses")
plt.ylabel("Profit")
plt.title("Expenses vs Profit")
plt.show()

# ================================
# 4. CORRELATION ANALYSIS
# ================================

print("\n📊 CORRELATION ANALYSIS")

correlation = df.corr(numeric_only=True)
print("\nCorrelation Matrix:\n", correlation)

plt.figure()
sns.heatmap(correlation, annot=True, cmap="coolwarm")
plt.title("Correlation Heatmap")
plt.show()

# ================================
# 5. DATASET COMPARISON
# ================================

print("\n📊 DATASET COMPARISON")

plt.figure()
plt.scatter(df["Employees"], df["Revenue"])
plt.xlabel("Employees")
plt.ylabel("Revenue")
plt.title("Employees vs Revenue")
plt.show()

# ================================
# 6. BUSINESS INSIGHT
# ================================

best_month = df.loc[df["Profit"].idxmax()]

print("\n📈 BUSINESS INSIGHT")
print(f"Best Month: {best_month['Month']}")
print(f"Highest Profit: {best_month['Profit']}")

print("\n✅ ALL MEDIUM TASKS COMPLETED")