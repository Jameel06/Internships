import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  compactUsd,
  correlation,
  DEAL_COLORS,
  downloadCsv,
  parseCsv,
  productColor,
  toSale,
  usd,
  type Sale,
} from "./data";

type Year = "all" | number;

const CORR_KEYS = [
  { key: "sales", label: "Revenue" },
  { key: "quantity", label: "Quantity" },
  { key: "price", label: "Unit price" },
  { key: "msrp", label: "MSRP" },
];

function MoneyTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tip">
      <span className="tip-label">{label}</span>
      {payload.map((entry: any) => (
        <div className="tip-row" key={entry.dataKey}>
          <span className="tip-dot" style={{ background: entry.color || entry.fill }} />
          <span>{entry.name}</span>
          <strong>{usd(Number(entry.value))}</strong>
        </div>
      ))}
    </div>
  );
}

function SliceTip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="tip">
      <span className="tip-label">{item.name} deals</span>
      <div className="tip-row">
        <span className="tip-dot" style={{ background: item.payload.fill }} />
        <span>Revenue</span>
        <strong>{usd(Number(item.value))}</strong>
      </div>
    </div>
  );
}

export default function App() {
  const [rows, setRows] = useState<Sale[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [year, setYear] = useState<Year>("all");
  const [countries, setCountries] = useState<string[]>([]);
  const [products, setProducts] = useState<string[]>([]);

  useEffect(() => {
    fetch("/data/sales.csv")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the dataset");
        return response.text();
      })
      .then((text) => {
        const parsed = parseCsv(text).map(toSale).filter((row) => row.iso);
        setRows(parsed);
        setCountries([...new Set(parsed.map((row) => row.country))].sort());
        setProducts([...new Set(parsed.map((row) => row.productLine))].sort());
      })
      .catch((err) => setError(err.message));
  }, []);

  const years = useMemo(
    () => [...new Set(rows.map((row) => row.year))].sort((a, b) => a - b),
    [rows],
  );

  const countryOptions = useMemo(
    () => [...new Set(rows.map((row) => row.country))].sort(),
    [rows],
  );

  const productOptions = useMemo(
    () => [...new Set(rows.map((row) => row.productLine))].sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    const activeCountries = countries.length ? countries : countryOptions;
    const activeProducts = products.length ? products : productOptions;
    return rows.filter(
      (row) =>
        (year === "all" || row.year === year) &&
        activeCountries.includes(row.country) &&
        activeProducts.includes(row.productLine),
    );
  }, [rows, year, countries, products, countryOptions, productOptions]);

  const totals = useMemo(() => {
    const orders = new Set(filtered.map((row) => row.order));
    const customers = new Set(filtered.map((row) => row.customer));
    const sales = filtered.reduce((sum, row) => sum + row.sales, 0);
    const units = filtered.reduce((sum, row) => sum + row.quantity, 0);
    return {
      sales,
      orders: orders.size,
      customers: customers.size,
      units,
      average: orders.size ? sales / orders.size : 0,
      countries: new Set(filtered.map((row) => row.country)).size,
    };
  }, [filtered]);

  const monthly = useMemo(() => {
    const map = new Map<string, { month: string; sales: number; orders: Set<string> }>();
    for (const row of filtered) {
      const entry = map.get(row.month) || { month: row.month, sales: 0, orders: new Set<string>() };
      entry.sales += row.sales;
      entry.orders.add(row.order);
      map.set(row.month, entry);
    }
    return [...map.values()]
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((entry) => ({ month: entry.month, sales: entry.sales, orders: entry.orders.size }));
  }, [filtered]);

  const byCountry = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of filtered) map.set(row.country, (map.get(row.country) || 0) + row.sales);
    return [...map.entries()]
      .map(([country, sales]) => ({ country, sales }))
      .sort((a, b) => b.sales - a.sales);
  }, [filtered]);

  const byProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of filtered) {
      map.set(row.productLine, (map.get(row.productLine) || 0) + row.sales);
    }
    return [...map.entries()]
      .map(([productLine, sales]) => ({ productLine, sales }))
      .sort((a, b) => b.sales - a.sales);
  }, [filtered]);

  const dealSplit = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of filtered) map.set(row.dealSize, (map.get(row.dealSize) || 0) + row.sales);
    return ["Small", "Medium", "Large"]
      .filter((size) => map.has(size))
      .map((size) => ({ name: size, value: map.get(size) || 0, fill: DEAL_COLORS[size] }));
  }, [filtered]);

  const topCustomers = useMemo(() => {
    const map = new Map<
      string,
      { customer: string; country: string; sales: number; orders: Set<string> }
    >();
    for (const row of filtered) {
      const entry =
        map.get(row.customer) || {
          customer: row.customer,
          country: row.country,
          sales: 0,
          orders: new Set<string>(),
        };
      entry.sales += row.sales;
      entry.orders.add(row.order);
      map.set(row.customer, entry);
    }
    return [...map.values()].sort((a, b) => b.sales - a.sales).slice(0, 8);
  }, [filtered]);

  const matrix = useMemo(() => {
    const values = filtered.map((row) => ({
      sales: row.sales,
      quantity: row.quantity,
      price: row.price,
      msrp: row.msrp,
    }));
    return correlation(values);
  }, [filtered]);

  const strongest = useMemo(() => {
    let best = { a: "", b: "", value: 0 };
    for (let i = 0; i < matrix.length; i += 1) {
      for (let j = i + 1; j < matrix.length; j += 1) {
        if (Math.abs(matrix[i][j]) > Math.abs(best.value)) {
          best = { a: CORR_KEYS[i].label, b: CORR_KEYS[j].label, value: matrix[i][j] };
        }
      }
    }
    return best;
  }, [matrix]);

  const peakMonth = useMemo(
    () =>
      monthly.reduce<{ month: string; sales: number } | null>(
        (top, row) => (!top || row.sales > top.sales ? row : top),
        null,
      ),
    [monthly],
  );

  const latest = useMemo(
    () => [...filtered].sort((a, b) => b.iso.localeCompare(a.iso)).slice(0, 40),
    [filtered],
  );

  function toggle(list: string[], setter: (next: string[]) => void, value: string) {
    if (list.includes(value)) {
      if (list.length === 1) return;
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  }

  function reset() {
    setYear("all");
    setCountries(countryOptions);
    setProducts(productOptions);
  }

  const allCountries = countries.length === countryOptions.length;
  const allProducts = products.length === productOptions.length;

  if (error) {
    return (
      <div className="page center">
        <div className="panel error">
          <strong>Could not open the dashboard</strong>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="glow glow-a" />
      <div className="glow glow-b" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◇</span>
          <div>
            <strong>Compass</strong>
            <span>sales performance</span>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="live-dot" />
          2,823 lines · 2003–2005
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <p className="eyebrow">Kodbud internship · Task 08</p>
          <h1>
            Every order, <span>by market and product.</span>
          </h1>
          <p className="lede">
            Three years of order lines from the classic sample sales dataset. Filter a
            market, compare product lines, read the correlations and take the slice with
            you as CSV.
          </p>
        </section>

        <div className="layout">
          <aside className="panel sidebar">
            <div className="side-head">
              <h2>Filters</h2>
              <button type="button" className="link" onClick={reset}>
                Reset
              </button>
            </div>

            <div className="side-section">
              <span className="side-label">Year</span>
              <div className="segmented">
                <button
                  type="button"
                  className={year === "all" ? "seg active" : "seg"}
                  onClick={() => setYear("all")}
                >
                  All
                </button>
                {years.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={year === value ? "seg active" : "seg"}
                    onClick={() => setYear(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className="side-section">
              <div className="side-label-row">
                <span className="side-label">Product line</span>
                <button
                  type="button"
                  className="link"
                  onClick={() => setProducts(allProducts ? [productOptions[0]] : productOptions)}
                >
                  {allProducts ? "Only one" : "All"}
                </button>
              </div>
              <div className="check-list">
                {productOptions.map((product, index) => (
                  <label key={product} className="check">
                    <input
                      type="checkbox"
                      checked={products.includes(product)}
                      onChange={() => toggle(products, setProducts, product)}
                    />
                    <i className="tick" />
                    <span className="swatch" style={{ background: productColor(product, index) }} />
                    <span>{product}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="side-section">
              <div className="side-label-row">
                <span className="side-label">Country</span>
                <button
                  type="button"
                  className="link"
                  onClick={() => setCountries(allCountries ? [countryOptions[0]] : countryOptions)}
                >
                  {allCountries ? "Clear" : "All"}
                </button>
              </div>
              <div className="check-list scroll">
                {countryOptions.map((country) => (
                  <label key={country} className="check">
                    <input
                      type="checkbox"
                      checked={countries.includes(country)}
                      onChange={() => toggle(countries, setCountries, country)}
                    />
                    <i className="tick" />
                    <span>{country}</span>
                  </label>
                ))}
              </div>
            </div>

            <p className="side-summary">
              <strong>{filtered.length.toLocaleString()}</strong> of{" "}
              {rows.length.toLocaleString()} lines
              <br />
              {totals.countries} countries in view
            </p>

            <button type="button" className="download block" onClick={() => downloadCsv(filtered, "sales-filtered.csv")}>
              ↓ Download slice
            </button>
          </aside>

          <div className="content">
            {rows.length === 0 ? (
              <section className="panel loading">
                <span className="spinner" />
                Loading 2,823 order lines…
              </section>
            ) : (
              <>
                <section className="kpis">
                  <article className="panel kpi">
                    <span>Net sales</span>
                    <strong>{compactUsd(totals.sales)}</strong>
                    <small>{usd(totals.sales)}</small>
                  </article>
                  <article className="panel kpi">
                    <span>Orders</span>
                    <strong>{totals.orders.toLocaleString("en-US")}</strong>
                    <small>{totals.customers} customers</small>
                  </article>
                  <article className="panel kpi accent">
                    <span>Avg. order value</span>
                    <strong>{usd(totals.average)}</strong>
                    <small>per unique order</small>
                  </article>
                  <article className="panel kpi">
                    <span>Units sold</span>
                    <strong>{totals.units.toLocaleString("en-US")}</strong>
                    <small>{filtered.length.toLocaleString()} order lines</small>
                  </article>
                </section>

                <div className="grid-main">
                  <section className="panel chart-card">
                    <div className="card-head">
                      <div>
                        <h2>Monthly revenue</h2>
                        <p>{monthly.length} months in view · peak {peakMonth?.month}</p>
                      </div>
                    </div>
                    <div className="chart tall">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={monthly} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
                          <defs>
                            <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#fb923c" stopOpacity={0.32} />
                              <stop offset="100%" stopColor="#fb923c" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="#2b1826" strokeDasharray="3 6" vertical={false} />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: "#9c7e90", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={30}
                          />
                          <YAxis
                            tick={{ fill: "#9c7e90", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            width={50}
                            tickFormatter={(value) => compactUsd(Number(value))}
                          />
                          <Tooltip content={<MoneyTip />} />
                          <Area
                            type="monotone"
                            dataKey="sales"
                            name="Revenue"
                            stroke="#fb923c"
                            strokeWidth={2}
                            fill="url(#sales)"
                            dot={false}
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  <section className="panel chart-card">
                    <div className="card-head">
                      <div>
                        <h2>Deal size mix</h2>
                        <p>Revenue by deal band</p>
                      </div>
                    </div>
                    <div className="donut">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={dealSplit}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={52}
                            outerRadius={78}
                            paddingAngle={2}
                            stroke="none"
                            isAnimationActive={false}
                          >
                            {dealSplit.map((item) => (
                              <Cell key={item.name} fill={item.fill} />
                            ))}
                          </Pie>
                          <Tooltip content={<SliceTip />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="donut-center">
                        <span>Revenue</span>
                        <strong>{compactUsd(totals.sales)}</strong>
                      </div>
                    </div>
                    <ul className="donut-legend">
                      {dealSplit.map((item) => (
                        <li key={item.name}>
                          <i className="swatch" style={{ background: item.fill }} />
                          <span>{item.name}</span>
                          <b>{Math.round((item.value / (totals.sales || 1)) * 100)}%</b>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                <div className="grid-2">
                  <section className="panel chart-card">
                    <div className="card-head">
                      <div>
                        <h2>Top countries</h2>
                        <p>Revenue by market, top 10</p>
                      </div>
                    </div>
                    <div className="chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={byCountry.slice(0, 10)}
                          layout="vertical"
                          margin={{ top: 4, right: 16, bottom: 0, left: 0 }}
                        >
                          <CartesianGrid stroke="#2b1826" strokeDasharray="3 6" horizontal={false} />
                          <XAxis
                            type="number"
                            tick={{ fill: "#9c7e90", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => compactUsd(Number(value))}
                          />
                          <YAxis
                            type="category"
                            dataKey="country"
                            width={86}
                            tick={{ fill: "#c9aebe", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip content={<MoneyTip />} cursor={{ fill: "rgba(251,146,60,0.05)" }} />
                          <Bar dataKey="sales" name="Revenue" fill="#f472b6" radius={[0, 5, 5, 0]} isAnimationActive={false} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  <section className="panel chart-card">
                    <div className="card-head">
                      <div>
                        <h2>Product lines</h2>
                        <p>Revenue by category</p>
                      </div>
                    </div>
                    <div className="chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={byProduct}
                          layout="vertical"
                          margin={{ top: 4, right: 16, bottom: 0, left: 0 }}
                        >
                          <CartesianGrid stroke="#2b1826" strokeDasharray="3 6" horizontal={false} />
                          <XAxis
                            type="number"
                            tick={{ fill: "#9c7e90", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => compactUsd(Number(value))}
                          />
                          <YAxis
                            type="category"
                            dataKey="productLine"
                            width={86}
                            tick={{ fill: "#c9aebe", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip content={<MoneyTip />} cursor={{ fill: "rgba(251,146,60,0.05)" }} />
                          <Bar dataKey="sales" name="Revenue" radius={[0, 5, 5, 0]} isAnimationActive={false}>
                            {byProduct.map((item, index) => (
                              <Cell key={item.productLine} fill={productColor(item.productLine, index)} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                </div>

                <div className="grid-2">
                  <section className="panel corr-card">
                    <div className="card-head">
                      <div>
                        <h2>Correlation matrix</h2>
                        <p>Pearson r · strongest: {strongest.a} ↔ {strongest.b}</p>
                      </div>
                    </div>
                    <div className="corr">
                      <span />
                      {CORR_KEYS.map((item) => (
                        <span key={item.key} className="corr-head">
                          {item.label}
                        </span>
                      ))}
                      {CORR_KEYS.map((rowKey, i) => (
                        <div className="corr-row" key={rowKey.key}>
                          <span className="corr-head">{rowKey.label}</span>
                          {CORR_KEYS.map((colKey, j) => {
                            const value = matrix[i]?.[j] ?? 0;
                            const strength = Math.min(Math.abs(value), 1);
                            const background =
                              value >= 0
                                ? `rgba(251, 146, 60, ${0.08 + strength * 0.62})`
                                : `rgba(56, 189, 248, ${0.08 + strength * 0.62})`;
                            return (
                              <span
                                key={colKey.key}
                                className="corr-cell"
                                style={{ background }}
                                title={`${rowKey.label} vs ${colKey.label}: ${value.toFixed(2)}`}
                              >
                                {value.toFixed(2)}
                              </span>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <p className="corr-note">
                      Warm cells are positive, cool cells are negative. Unit price tracks MSRP
                      closely, while quantity stays nearly independent of both.
                    </p>
                  </section>

                  <section className="panel customers-card">
                    <div className="card-head">
                      <div>
                        <h2>Top customers</h2>
                        <p>By revenue in the current slice</p>
                      </div>
                    </div>
                    <ol className="customers">
                      {topCustomers.map((customer, index) => (
                        <li key={customer.customer}>
                          <span className="rank">{index + 1}</span>
                          <div className="who">
                            <strong>{customer.customer}</strong>
                            <span>
                              {customer.country} · {customer.orders.size} orders
                            </span>
                          </div>
                          <b>{compactUsd(customer.sales)}</b>
                        </li>
                      ))}
                    </ol>
                  </section>
                </div>

                <section className="panel insights">
                  <h2>What the numbers say</h2>
                  <ul>
                    <li>
                      <span className="badge">◎</span>
                      <p>
                        <strong>{byCountry[0]?.country}</strong> is the largest market at{" "}
                        {usd(byCountry[0]?.sales ?? 0)} —{" "}
                        {Math.round(((byCountry[0]?.sales ?? 0) / (totals.sales || 1)) * 100)}% of
                        revenue in view.
                      </p>
                    </li>
                    <li>
                      <span className="badge">▤</span>
                      <p>
                        <strong>{byProduct[0]?.productLine}</strong> leads product lines with{" "}
                        {usd(byProduct[0]?.sales ?? 0)}.
                      </p>
                    </li>
                    <li>
                      <span className="badge">▲</span>
                      <p>
                        <strong>{peakMonth?.month}</strong> was the peak month at{" "}
                        {usd(peakMonth?.sales ?? 0)}; the average month is{" "}
                        {usd(totals.sales / (monthly.length || 1))}.
                      </p>
                    </li>
                    <li>
                      <span className="badge">∿</span>
                      <p>
                        Strongest correlation is <strong>{strongest.a}</strong> ↔{" "}
                        <strong>{strongest.b}</strong> at r = {strongest.value.toFixed(2)} — price
                        tracks list price, while quantity and price are essentially unrelated.
                      </p>
                    </li>
                  </ul>
                </section>

                <section className="panel table-card">
                  <div className="card-head">
                    <div>
                      <h2>Order lines</h2>
                      <p>
                        Newest {latest.length} of {filtered.length.toLocaleString()} rows
                      </p>
                    </div>
                    <button
                      type="button"
                      className="download"
                      onClick={() => downloadCsv(filtered, "sales-filtered.csv")}
                    >
                      ↓ CSV
                    </button>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Date</th>
                          <th>Customer</th>
                          <th>Country</th>
                          <th>Product</th>
                          <th>Qty</th>
                          <th>Revenue</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {latest.map((row) => (
                          <tr key={`${row.order}-${row.line}`}>
                            <td className="mono">{row.order}</td>
                            <td className="mono dim">{row.iso}</td>
                            <td className="customer">{row.customer}</td>
                            <td>{row.country}</td>
                            <td>
                              <span className="cat">
                                <i
                                  className="swatch"
                                  style={{
                                    background: productColor(
                                      row.productLine,
                                      productOptions.indexOf(row.productLine),
                                    ),
                                  }}
                                />
                                {row.productLine}
                              </span>
                            </td>
                            <td className="mono">{row.quantity}</td>
                            <td className="mono money">{usd(row.sales)}</td>
                            <td>
                              <span
                                className={`status ${row.status.toLowerCase().replace(/\s+/g, "-")}`}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, TypeScript, Recharts, Vercel</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/08-sales-performance-dashboard">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
