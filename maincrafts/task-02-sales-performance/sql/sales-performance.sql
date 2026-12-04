-- Sales by Region
SELECT c.region,
       SUM(o.sales) AS total_sales
FROM orders o
JOIN customers c
ON o.customer_id = c.customer_id
GROUP BY c.region;

-- Profit Margin
SELECT product_category,
       SUM(profit)/SUM(sales) AS profit_margin
FROM orders
GROUP BY product_category;

-- Monthly Trend
SELECT DATE_TRUNC('month', order_date) AS month,
       SUM(sales) AS monthly_sales
FROM orders
GROUP BY month
ORDER BY month;

-- Top Customers
SELECT c.customer_name,
       SUM(o.sales) AS revenue
FROM orders o
JOIN customers c
ON o.customer_id = c.customer_id
GROUP BY c.customer_name
ORDER BY revenue DESC
LIMIT 5;

-- EXPORT FINAL DATA
SELECT 
    o.*,
    c.customer_name,
    c.region,
    c.segment
FROM orders o
JOIN customers c
ON o.customer_id = c.customer_id;