import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { parseCsv } from "./csv";

type Month = {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
  employees: number;
  csat: number;
  margin: number;
};

type Range = "all" | "h1" | "h2";

const RANGES: { id: Range; label: string }[] = [
  { id: "all", label: "Full year" },
  { id: "h1", label: "H1" },
  { id: "h2", label: "H2" },
];

const money = (value: number) =>
  `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const compact = (value: number) => {
  if (Math.abs(value) >= 100000) return `${(value / 100000).toFixed(1)}L`;
  if (Math.abs(value) >= 1000) return `${Math.round(value / 1000)}k`;
  return `${value}`;
};

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tip">
      <span className="tip-label">{label}</span>
      {payload.map((entry: any) => (
        <div className="tip-row" key={entry.dataKey}>
          <span className="tip-dot" style={{ background: entry.color }} />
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

export default function App() {
  const [rows, setRows] = useState<Month[]>([]);
  const [range, setRange] = useState<Range>("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/data/company.csv")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the dataset");
        return response.text();
      })
      .then((text) => {
        const parsed = parseCsv(text).map((row) => {
          const revenue = Number(row.Revenue);
          const profit = Number(row.Profit);
          return {
            month: row.Month,
            revenue,
            expenses: Number(row.Expenses),
            profit,
            employees: Number(row.Employees),
            csat: Number(row["Customer_Satisfaction (%)"]),
            margin: revenue ? (profit / revenue) * 100 : 0,
          };
        });
        setRows(parsed);
      })
      .catch((err) => setError(err.message));
  }, []);

  const view = useMemo(() => {
    if (range === "h1") return rows.slice(0, 6);
    if (range === "h2") return rows.slice(6);
    return rows;
  }, [rows, range]);

  const totals = useMemo(() => {
    const revenue = view.reduce((sum, row) => sum + row.revenue, 0);
    const expenses = view.reduce((sum, row) => sum + row.expenses, 0);
    const profit = view.reduce((sum, row) => sum + row.profit, 0);
    const csat = view.reduce((sum, row) => sum + row.csat, 0) / (view.length || 1);
    const best = view.reduce<Month | null>(
      (top, row) => (!top || row.profit > top.profit ? row : top),
      null,
    );
    const first = view[0];
    const last = view[view.length - 1];
    return {
      revenue,
      expenses,
      profit,
      csat,
      margin: revenue ? (profit / revenue) * 100 : 0,
      best,
      growth: first && last && first.revenue ? ((last.revenue - first.revenue) / first.revenue) * 100 : 0,
      headcount: first && last ? last.employees - first.employees : 0,
    };
  }, [view]);

  const bestMargin = useMemo(
    () => view.reduce<Month | null>((top, row) => (!top || row.margin > top.margin ? row : top), null),
    [view],
  );
  const bestCsat = useMemo(
    () => view.reduce<Month | null>((top, row) => (!top || row.csat > top.csat ? row : top), null),
    [view],
  );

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
          <span className="brand-mark">▤</span>
          <div>
            <strong>Ledger</strong>
            <span>company finance</span>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="live-dot" />
          FY · 12 months
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <div>
            <p className="eyebrow">Kodbud internship · Task 06</p>
            <h1>
              One year of the business, <span>at a glance.</span>
            </h1>
            <p className="lede">
              Revenue, expenses, profit, headcount and satisfaction — with the insights
              the spreadsheet actually supports, calculated from the same CSV.
            </p>
          </div>
          <div className="range-tabs" role="tablist" aria-label="Period">
            {RANGES.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={range === option.id}
                className={range === option.id ? "range active" : "range"}
                onClick={() => setRange(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        {rows.length === 0 ? (
          <section className="panel loading">
            <span className="spinner" />
            Loading the twelve-month ledger…
          </section>
        ) : (
          <>
            <section className="kpis">
              <article className="panel kpi">
                <span>Revenue</span>
                <strong>{money(totals.revenue)}</strong>
                <small className={totals.growth >= 0 ? "up" : "down"}>
                  {totals.growth >= 0 ? "▲" : "▼"} {Math.abs(totals.growth).toFixed(1)}% across
                  the period
                </small>
              </article>
              <article className="panel kpi">
                <span>Profit</span>
                <strong>{money(totals.profit)}</strong>
                <small>{money(totals.expenses)} in expenses</small>
              </article>
              <article className="panel kpi accent">
                <span>Net margin</span>
                <strong>{totals.margin.toFixed(1)}%</strong>
                <small>profit ÷ revenue</small>
              </article>
              <article className="panel kpi">
                <span>Avg. satisfaction</span>
                <strong>{totals.csat.toFixed(1)}%</strong>
                <small>{totals.headcount >= 0 ? "+" : ""}{totals.headcount} headcount</small>
              </article>
            </section>

            <section className="panel chart-card wide">
              <div className="card-head">
                <div>
                  <h2>Revenue vs expenses</h2>
                  <p>Monthly totals in rupees</p>
                </div>
                <span className="legend">
                  <i className="dot revenue" /> revenue
                  <i className="dot expenses" /> expenses
                </span>
              </div>
              <div className="chart tall">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={view} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2dd4bf" stopOpacity={0.32} />
                        <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1f2f2e" strokeDasharray="3 6" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: "#6b8f8b", fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis
                      tick={{ fill: "#6b8f8b", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={46}
                      tickFormatter={(value) => compact(Number(value))}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke="#2dd4bf"
                      strokeWidth={2.2}
                      fill="url(#rev)"
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="expenses"
                      name="Expenses"
                      stroke="#f87171"
                      strokeWidth={1.8}
                      strokeDasharray="4 4"
                      fill="transparent"
                      dot={false}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <div className="grid-2">
              <section className="panel chart-card">
                <div className="card-head">
                  <div>
                    <h2>Profit by month</h2>
                    <p>Highest: {totals.best?.month} · {money(totals.best?.profit ?? 0)}</p>
                  </div>
                </div>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={view} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                      <CartesianGrid stroke="#1f2f2e" strokeDasharray="3 6" vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: "#6b8f8b", fontSize: 10 }} tickLine={false} axisLine={false} />
                      <YAxis
                        tick={{ fill: "#6b8f8b", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        width={42}
                        tickFormatter={(value) => compact(Number(value))}
                      />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(45,212,191,0.06)" }} />
                      <Bar dataKey="profit" name="Profit" fill="#a3e635" radius={[5, 5, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel chart-card">
                <div className="card-head">
                  <div>
                    <h2>Margin &amp; satisfaction</h2>
                    <p>
                      Best margin {bestMargin?.margin.toFixed(1)}% · CSAT peak{" "}
                      {bestCsat?.csat}%
                    </p>
                  </div>
                  <span className="legend">
                    <i className="dot margin" /> margin
                    <i className="dot csat" /> CSAT
                  </span>
                </div>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={view} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
                      <CartesianGrid stroke="#1f2f2e" strokeDasharray="3 6" vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: "#6b8f8b", fontSize: 10 }} tickLine={false} axisLine={false} />
                      <YAxis
                        yAxisId="left"
                        tick={{ fill: "#6b8f8b", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        width={38}
                        domain={["auto", "auto"]}
                        tickFormatter={(value) => `${Math.round(Number(value))}%`}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tick={{ fill: "#6b8f8b", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        width={34}
                        domain={[70, 100]}
                        tickFormatter={(value) => `${Math.round(Number(value))}%`}
                      />
                      <Tooltip content={<ChartTooltip />} />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="margin"
                        name="Margin"
                        stroke="#2dd4bf"
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="csat"
                        name="CSAT"
                        stroke="#fbbf24"
                        strokeWidth={1.8}
                        strokeDasharray="4 4"
                        dot={false}
                        isAnimationActive={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            <div className="grid-2 bottom">
              <section className="panel insights">
                <h2>What the numbers say</h2>
                <ul>
                  <li>
                    <span className="badge good">▲</span>
                    <p>
                      Revenue grew <strong>{totals.growth.toFixed(1)}%</strong> from{" "}
                      {view[0].month} to {view[view.length - 1].month}, while headcount rose
                      by {Math.abs(totals.headcount)}.
                    </p>
                  </li>
                  <li>
                    <span className="badge good">★</span>
                    <p>
                      <strong>{totals.best?.month}</strong> was the strongest month:{" "}
                      {money(totals.best?.profit ?? 0)} profit on{" "}
                      {money(totals.best?.revenue ?? 0)} revenue.
                    </p>
                  </li>
                  <li>
                    <span className="badge warn">!</span>
                    <p>
                      Satisfaction peaked at <strong>{bestCsat?.csat}%</strong> in{" "}
                      {bestCsat?.month}; the period average is {totals.csat.toFixed(1)}%.
                    </p>
                  </li>
                  <li>
                    <span className="badge good">%</span>
                    <p>
                      Every month is profitable, and margin holds between{" "}
                      {Math.min(...view.map((row) => row.margin)).toFixed(1)}% and{" "}
                      {Math.max(...view.map((row) => row.margin)).toFixed(1)}% — steady, not
                      volatile.
                    </p>
                  </li>
                </ul>
              </section>

              <section className="panel table-card">
                <div className="card-head">
                  <div>
                    <h2>Monthly ledger</h2>
                    <p>{view.length} rows · sorted by month</p>
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Revenue</th>
                        <th>Profit</th>
                        <th>Margin</th>
                        <th>CSAT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {view.map((row) => (
                        <tr key={row.month}>
                          <td className="month">{row.month}</td>
                          <td>{money(row.revenue)}</td>
                          <td className="positive">{money(row.profit)}</td>
                          <td>{row.margin.toFixed(1)}%</td>
                          <td>
                            <span className="csat-cell">
                              <span className="csat-bar">
                                <span style={{ width: `${row.csat}%` }} />
                              </span>
                              {row.csat}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, TypeScript, Recharts, Vercel</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/06-finance-dashboard">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
