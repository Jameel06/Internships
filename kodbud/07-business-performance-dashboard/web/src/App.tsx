import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  CATEGORIES,
  CATEGORY_COLORS,
  compact,
  money,
  parseCsv,
  REGION_COLORS,
  REGIONS,
  toRow,
  type Row,
} from "./data";

type Year = "all" | number;

function CartesianTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tip">
      <span className="tip-label">{label}</span>
      {payload.map((entry: any) => (
        <div className="tip-row" key={entry.dataKey}>
          <span className="tip-dot" style={{ background: entry.color || entry.fill }} />
          <span>{entry.name}</span>
          <strong>
            {entry.dataKey === "margin" || entry.dataKey === "csat"
              ? `${Number(entry.value).toFixed(1)}%`
              : money(Number(entry.value))}
          </strong>
        </div>
      ))}
    </div>
  );
}

function RegionTip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="tip">
      <span className="tip-label">{item.name}</span>
      <div className="tip-row">
        <span className="tip-dot" style={{ background: item.payload.fill }} />
        <span>Revenue</span>
        <strong>{money(item.value)}</strong>
      </div>
    </div>
  );
}

function ScatterTip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const row: Row = payload[0].payload;
  return (
    <div className="tip">
      <span className="tip-label">
        {row.month} · {row.region}
      </span>
      <div className="tip-row">
        <span className="tip-dot" style={{ background: CATEGORY_COLORS[row.category] }} />
        <span>{row.category}</span>
      </div>
      <div className="tip-row">
        <span>Marketing</span>
        <strong>{money(row.marketing)}</strong>
      </div>
      <div className="tip-row">
        <span>Profit</span>
        <strong>{money(row.profit)}</strong>
      </div>
    </div>
  );
}

export default function App() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [year, setYear] = useState<Year>("all");
  const [regions, setRegions] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetch("/data/business.csv")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the dataset");
        return response.text();
      })
      .then((text) => {
        const parsed = parseCsv(text).map(toRow);
        setRows(parsed);
        setRegions(REGIONS);
        setCategories(CATEGORIES);
      })
      .catch((err) => setError(err.message));
  }, []);

  const years = useMemo(
    () => [...new Set(rows.map((row) => row.year))].sort((a, b) => a - b),
    [rows],
  );

  const filtered = useMemo(() => {
    const activeRegions = regions.length ? regions : REGIONS;
    const activeCategories = categories.length ? categories : CATEGORIES;
    return rows.filter(
      (row) =>
        (year === "all" || row.year === year) &&
        activeRegions.includes(row.region) &&
        activeCategories.includes(row.category),
    );
  }, [rows, year, regions, categories]);

  const totals = useMemo(() => {
    const revenue = filtered.reduce((sum, row) => sum + row.revenue, 0);
    const profit = filtered.reduce((sum, row) => sum + row.profit, 0);
    const expenses = filtered.reduce((sum, row) => sum + row.expenses, 0);
    const marketing = filtered.reduce((sum, row) => sum + row.marketing, 0);
    const orders = filtered.reduce((sum, row) => sum + row.orders, 0);
    const csat =
      filtered.reduce((sum, row) => sum + row.csat, 0) / (filtered.length || 1);
    return {
      revenue,
      profit,
      expenses,
      marketing,
      orders,
      csat,
      margin: revenue ? (profit / revenue) * 100 : 0,
      roi: marketing ? profit / marketing : 0,
    };
  }, [filtered]);

  const monthly = useMemo(() => {
    const map = new Map<string, { month: string; revenue: number; profit: number }>();
    for (const row of filtered) {
      const entry = map.get(row.month) || { month: row.month, revenue: 0, profit: 0 };
      entry.revenue += row.revenue;
      entry.profit += row.profit;
      map.set(row.month, entry);
    }
    return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
  }, [filtered]);

  const byCategory = useMemo(() => {
    return CATEGORIES.map((category) => ({
      category,
      profit: filtered
        .filter((row) => row.category === category)
        .reduce((sum, row) => sum + row.profit, 0),
    })).filter((item) => item.profit !== 0);
  }, [filtered]);

  const byRegion = useMemo(() => {
    return REGIONS.map((region) => ({
      name: region,
      value: filtered
        .filter((row) => row.region === region)
        .reduce((sum, row) => sum + row.revenue, 0),
      fill: REGION_COLORS[region],
    })).filter((item) => item.value !== 0);
  }, [filtered]);

  const bestMonth = useMemo(
    () => monthly.reduce<{ month: string; profit: number } | null>(
      (top, row) => (!top || row.profit > top.profit ? row : top),
      null,
    ),
    [monthly],
  );

  const topRegion = useMemo(
    () => byRegion.reduce<{ name: string; value: number } | null>(
      (top, row) => (!top || row.value > top.value ? row : top),
      null,
    ),
    [byRegion],
  );

  const topCategory = useMemo(
    () => byCategory.reduce<{ category: string; profit: number } | null>(
      (top, row) => (!top || row.profit > top.profit ? row : top),
      null,
    ),
    [byCategory],
  );

  const latest = useMemo(
    () => [...filtered].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12),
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
    setRegions(REGIONS);
    setCategories(CATEGORIES);
  }

  function download() {
    const header = "Date,Month,Region,Product_Category,Revenue,Expenses,Profit,CSAT,Marketing_Spend,Orders";
    const lines = filtered.map((row) =>
      [
        row.date,
        row.month,
        row.region,
        row.category,
        row.revenue,
        row.expenses,
        row.profit,
        row.csat,
        row.marketing,
        row.orders,
      ].join(","),
    );
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "business-performance-filtered.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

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
          <span className="brand-mark">◫</span>
          <div>
            <strong>Pulse</strong>
            <span>business performance</span>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="live-dot" />
          968 rows · 60 months
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <p className="eyebrow">Kodbud internship · Task 07</p>
          <h1>
            The business, by <span>region and product.</span>
          </h1>
          <p className="lede">
            Five years of performance data across four regions and four categories.
            Filter the slice, and every KPI, chart and insight recalculates.
          </p>
        </section>

        <section className="panel filters">
          <div className="filter-row">
            <label className="select">
              <span>Year</span>
              <select
                value={String(year)}
                onChange={(event) =>
                  setYear(event.target.value === "all" ? "all" : Number(event.target.value))
                }
              >
                <option value="all">All years</option>
                {years.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <div className="filter-group">
              <span className="filter-label">Region</span>
              <div className="chips">
                {REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    className={regions.includes(region) ? "chip active" : "chip"}
                    onClick={() => toggle(regions, setRegions, region)}
                  >
                    <i className="swatch" style={{ background: REGION_COLORS[region] }} />
                    {region}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-label">Category</span>
              <div className="chips">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={categories.includes(category) ? "chip active" : "chip"}
                    onClick={() => toggle(categories, setCategories, category)}
                  >
                    <i className="swatch" style={{ background: CATEGORY_COLORS[category] }} />
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-actions">
              <button type="button" className="ghost" onClick={reset}>
                Reset
              </button>
              <button type="button" className="download" onClick={download}>
                ↓ CSV
              </button>
            </div>
          </div>
          <p className="filter-summary">
            {filtered.length.toLocaleString()} of {rows.length.toLocaleString()} rows selected
            {year === "all" ? "" : ` · ${year}`}
          </p>
        </section>

        {rows.length === 0 ? (
          <section className="panel loading">
            <span className="spinner" />
            Loading 968 rows…
          </section>
        ) : (
          <>
            <section className="kpis">
              <article className="panel kpi">
                <span>Revenue</span>
                <strong>{money(totals.revenue)}</strong>
                <small>{compact(totals.revenue)}</small>
              </article>
              <article className="panel kpi">
                <span>Profit</span>
                <strong>{money(totals.profit)}</strong>
                <small>{compact(totals.profit)} after expenses</small>
              </article>
              <article className="panel kpi accent">
                <span>Net margin</span>
                <strong>{totals.margin.toFixed(1)}%</strong>
                <small>{money(totals.expenses)} expenses</small>
              </article>
              <article className="panel kpi">
                <span>Orders</span>
                <strong>{Math.round(totals.orders).toLocaleString("en-IN")}</strong>
                <small>CSAT {totals.csat.toFixed(1)}% · ROI {totals.roi.toFixed(1)}×</small>
              </article>
            </section>

            <section className="panel chart-card wide">
              <div className="card-head">
                <div>
                  <h2>Revenue &amp; profit over time</h2>
                  <p>{monthly.length} months in the current slice</p>
                </div>
                <span className="legend">
                  <i className="dot revenue" /> revenue
                  <i className="dot profit" /> profit
                </span>
              </div>
              <div className="chart tall">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={monthly} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="biz" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#60a5fa" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1c2540" strokeDasharray="3 6" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#7085a8", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={28}
                    />
                    <YAxis
                      tick={{ fill: "#7085a8", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={54}
                      tickFormatter={(value) => compact(Number(value))}
                    />
                    <Tooltip content={<CartesianTip />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke="#60a5fa"
                      strokeWidth={2}
                      fill="url(#biz)"
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      name="Profit"
                      stroke="#a3e635"
                      strokeWidth={1.8}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            <div className="grid-2">
              <section className="panel chart-card">
                <div className="card-head">
                  <div>
                    <h2>Profit by category</h2>
                    <p>Top: {topCategory?.category}</p>
                  </div>
                </div>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byCategory} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                      <CartesianGrid stroke="#1c2540" strokeDasharray="3 6" vertical={false} />
                      <XAxis
                        dataKey="category"
                        tick={{ fill: "#7085a8", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#7085a8", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        width={50}
                        tickFormatter={(value) => compact(Number(value))}
                      />
                      <Tooltip content={<CartesianTip />} cursor={{ fill: "rgba(96,165,250,0.05)" }} />
                      <Bar dataKey="profit" name="Profit" radius={[5, 5, 0, 0]} isAnimationActive={false}>
                        {byCategory.map((item) => (
                          <Cell key={item.category} fill={CATEGORY_COLORS[item.category]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel chart-card">
                <div className="card-head">
                  <div>
                    <h2>Revenue share by region</h2>
                    <p>Top: {topRegion?.name}</p>
                  </div>
                </div>
                <div className="donut-wrap">
                  <div className="donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={byRegion}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={54}
                          outerRadius={78}
                          paddingAngle={2}
                          stroke="none"
                          isAnimationActive={false}
                        >
                          {byRegion.map((item) => (
                            <Cell key={item.name} fill={item.fill} />
                          ))}
                        </Pie>
                        <Tooltip content={<RegionTip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="donut-center">
                      <span>Total</span>
                      <strong>{compact(totals.revenue)}</strong>
                    </div>
                  </div>
                  <ul className="donut-legend">
                    {byRegion.map((item) => (
                      <li key={item.name}>
                        <i className="swatch" style={{ background: item.fill }} />
                        <span>{item.name}</span>
                        <b>{Math.round((item.value / (totals.revenue || 1)) * 100)}%</b>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>

            <div className="grid-2">
              <section className="panel chart-card">
                <div className="card-head">
                  <div>
                    <h2>Marketing spend vs profit</h2>
                    <p>One dot per row, coloured by category</p>
                  </div>
                </div>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 8, right: 10, bottom: 4, left: 0 }}>
                      <CartesianGrid stroke="#1c2540" strokeDasharray="3 6" />
                      <XAxis
                        type="number"
                        dataKey="marketing"
                        name="Marketing"
                        tick={{ fill: "#7085a8", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => compact(Number(value))}
                      />
                      <YAxis
                        type="number"
                        dataKey="profit"
                        name="Profit"
                        tick={{ fill: "#7085a8", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        width={50}
                        tickFormatter={(value) => compact(Number(value))}
                      />
                      <ZAxis range={[16, 16]} />
                      <Tooltip content={<ScatterTip />} />
                      {CATEGORIES.map((category) => (
                        <Scatter
                          key={category}
                          name={category}
                          data={filtered.filter((row) => row.category === category)}
                          fill={CATEGORY_COLORS[category]}
                          fillOpacity={0.55}
                          isAnimationActive={false}
                        />
                      ))}
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
                <div className="scatter-legend">
                  {CATEGORIES.map((category) => (
                    <span key={category}>
                      <i className="swatch" style={{ background: CATEGORY_COLORS[category] }} />
                      {category}
                    </span>
                  ))}
                </div>
              </section>

              <section className="panel insights">
                <h2>What stands out</h2>
                <ul>
                  <li>
                    <span className="badge">★</span>
                    <p>
                      <strong>{bestMonth?.month}</strong> was the strongest month with{" "}
                      {money(bestMonth?.profit ?? 0)} profit.
                    </p>
                  </li>
                  <li>
                    <span className="badge">◎</span>
                    <p>
                      <strong>{topRegion?.name}</strong> leads revenue at{" "}
                      {money(topRegion?.value ?? 0)} —{" "}
                      {Math.round(((topRegion?.value ?? 0) / (totals.revenue || 1)) * 100)}% of
                      the slice.
                    </p>
                  </li>
                  <li>
                    <span className="badge">▤</span>
                    <p>
                      <strong>{topCategory?.category}</strong> is the profit engine at{" "}
                      {money(topCategory?.profit ?? 0)}.
                    </p>
                  </li>
                  <li>
                    <span className="badge">%</span>
                    <p>
                      Every ₹1 of marketing returns{" "}
                      <strong>₹{totals.roi.toFixed(1)}</strong> of profit; average satisfaction
                      is {totals.csat.toFixed(1)}%.
                    </p>
                  </li>
                </ul>
              </section>
            </div>

            <section className="panel table-card">
              <div className="card-head">
                <div>
                  <h2>Recent rows</h2>
                  <p>
                    Showing {latest.length} of {filtered.length.toLocaleString()} — newest first
                  </p>
                </div>
                <button type="button" className="download small" onClick={download}>
                  ↓ Download slice
                </button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Region</th>
                      <th>Category</th>
                      <th>Revenue</th>
                      <th>Profit</th>
                      <th>Margin</th>
                      <th>CSAT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latest.map((row) => (
                      <tr key={`${row.date}-${row.region}-${row.category}`}>
                        <td className="month">{row.month}</td>
                        <td>{row.region}</td>
                        <td>
                          <span className="cat">
                            <i className="swatch" style={{ background: CATEGORY_COLORS[row.category] }} />
                            {row.category}
                          </span>
                        </td>
                        <td>{money(row.revenue)}</td>
                        <td className="positive">{money(row.profit)}</td>
                        <td>{((row.profit / row.revenue) * 100).toFixed(1)}%</td>
                        <td>{row.csat}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, TypeScript, Recharts, Vercel</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/07-business-performance-dashboard">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
