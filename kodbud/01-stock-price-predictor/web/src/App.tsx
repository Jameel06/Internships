import { useEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fitForecast, type Forecast, type PricePoint } from "./regression";

type Quote = {
  symbol: string;
  currency: string;
  exchange: string;
  price: number;
  points: PricePoint[];
};

const PRESETS = [
  { label: "Reliance", value: "RELIANCE.NS" },
  { label: "TCS", value: "TCS.NS" },
  { label: "Infosys", value: "INFY.NS" },
  { label: "HDFC Bank", value: "HDFCBANK.NS" },
  { label: "Nifty 50", value: "^NSEI" },
  { label: "Apple", value: "AAPL" },
];

const RANGES = [
  { value: "1y", label: "1 year" },
  { value: "2y", label: "2 years" },
  { value: "5y", label: "5 years" },
  { value: "10y", label: "10 years" },
];

const CURRENCY: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
};

function money(value: number, currency: string) {
  const symbol = CURRENCY[currency] || "";
  return `${symbol}${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}${symbol ? "" : ` ${currency}`}`;
}

function compact(value: number) {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return value.toFixed(0);
}

function shortDate(ms: number) {
  return new Date(ms).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function ChartTooltip({ active, payload, label, currency }: any) {
  if (!active || !payload?.length) return null;
  const point = payload.find((entry: any) => entry.value != null);
  if (!point) return null;
  const isForecast = point.dataKey === "forecast";
  return (
    <div className="tooltip">
      <span className="tooltip-label">{label}</span>
      <strong>{money(Number(point.value), currency)}</strong>
      <span className={`tooltip-tag ${isForecast ? "is-forecast" : ""}`}>
        {isForecast ? "projection" : "close"}
      </span>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState("RELIANCE.NS");
  const [range, setRange] = useState("2y");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(symbol: string, window = range) {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/quote?symbol=${encodeURIComponent(symbol)}&range=${window}`,
      );
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not load market data");
      const result = fitForecast(body.points);
      setQuote(body);
      setForecast(result);
      setQuery(body.symbol);
    } catch (err) {
      setQuote(null);
      setForecast(null);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load("RELIANCE.NS", "2y");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chart = useMemo(() => {
    if (!quote || !forecast) return [];
    const history = quote.points.slice(-180);
    const rows = history.map((point) => ({
      label: shortDate(point.t),
      price: point.c as number | null,
      forecast: null as number | null,
    }));
    rows[rows.length - 1].forecast = history[history.length - 1].c;
    forecast.path.forEach((value, index) => {
      rows.push({ label: `+${index + 1}d`, price: null, forecast: value });
    });
    return rows;
  }, [quote, forecast]);

  const stats = useMemo(() => {
    if (!quote || !forecast) return null;
    const closes = quote.points.map((point) => point.c);
    return {
      last: closes[closes.length - 1],
      low: Math.min(...closes),
      high: Math.max(...closes),
      sessions: quote.points.length,
    };
  }, [quote, forecast]);

  const change = forecast?.changePct ?? 0;
  const up = change >= 0;

  return (
    <div className="page">
      <div className="glow glow-a" />
      <div className="glow glow-b" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◮</span>
          <div>
            <strong>Signal</strong>
            <span>stock forecast</span>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="dot" />
          10-day linear model
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <p className="eyebrow">Kodbud internship · Task 01</p>
          <h1>
            Where could this stock be <span>10 sessions</span> from now?
          </h1>
          <p className="lede">
            Real daily closes, a transparent least-squares fit, and a projection you can
            inspect. No black box, no fake candles.
          </p>
        </section>

        <section className="panel search-panel">
          <form
            className="search"
            onSubmit={(event) => {
              event.preventDefault();
              load(query);
            }}
          >
            <label className="field">
              <span>Ticker</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value.toUpperCase())}
                placeholder="RELIANCE.NS"
                spellCheck={false}
                autoComplete="off"
              />
            </label>
            <label className="field field-range">
              <span>Window</span>
              <select value={range} onChange={(event) => setRange(event.target.value)}>
                {RANGES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <button className="primary" type="submit" disabled={loading}>
              {loading ? "Forecasting…" : "Run forecast"}
            </button>
          </form>

          <div className="presets">
            {PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                className={quote?.symbol === preset.value ? "chip active" : "chip"}
                onClick={() => {
                  setQuery(preset.value);
                  load(preset.value);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <section className="panel error-panel">
            <strong>Could not run the forecast</strong>
            <p>{error}</p>
            <button type="button" className="ghost" onClick={() => load(query)}>
              Try again
            </button>
          </section>
        )}

        {quote && forecast && stats && (
          <>
            <section className="quote-head">
              <div>
                <h2>{quote.symbol}</h2>
                <p>
                  {quote.exchange}
                  {quote.currency ? ` · ${quote.currency}` : ""} · {stats.sessions} sessions
                  loaded
                </p>
              </div>
              <div className="quote-price">
                <span>Last close</span>
                <strong>{money(stats.last, quote.currency)}</strong>
              </div>
            </section>

            <section className="stats">
              <article className="panel stat">
                <span>10-day target</span>
                <strong>{money(forecast.target, quote.currency)}</strong>
                <small>projected close</small>
              </article>
              <article className={`panel stat ${up ? "good" : "bad"}`}>
                <span>Expected move</span>
                <strong>
                  {up ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
                </strong>
                <small>{up ? "upside" : "downside"} vs today</small>
              </article>
              <article className="panel stat">
                <span>Fit quality</span>
                <strong>R² {forecast.r2.toFixed(3)}</strong>
                <small>{forecast.samples} training pairs</small>
              </article>
              <article className="panel stat">
                <span>Range · {range}</span>
                <strong>
                  {compact(stats.low)} – {compact(stats.high)}
                </strong>
                <small>closing prices</small>
              </article>
            </section>

            <section className="panel chart-panel">
              <div className="chart-head">
                <div>
                  <h3>Price history &amp; projection</h3>
                  <p>Last 180 sessions, dashed line = model path</p>
                </div>
                <span className="legend">
                  <i className="legend-dot price" /> close
                  <i className="legend-dot projection" /> projection
                </span>
              </div>
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chart} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1e293b" strokeDasharray="3 6" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={36}
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={52}
                      tickFormatter={(value) => compact(Number(value))}
                    />
                    <Tooltip content={<ChartTooltip currency={quote.currency} />} />
                    <ReferenceLine x={chart[chart.length - 11]?.label} stroke="#334155" strokeDasharray="4 4" />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="#34d399"
                      strokeWidth={2}
                      fill="url(#priceFill)"
                      connectNulls={false}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="forecast"
                      stroke="#38bdf8"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      connectNulls
                      isAnimationActive={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="grid-2">
              <article className="panel forecast-list">
                <h3>Next 10 sessions</h3>
                <div className="forecast-rows">
                  {forecast.path.map((value, index) => {
                    const delta = ((value - stats.last) / stats.last) * 100;
                    return (
                      <div className="forecast-row" key={index}>
                        <span>Day {index + 1}</span>
                        <strong>{money(value, quote.currency)}</strong>
                        <em className={delta >= 0 ? "up" : "down"}>
                          {delta >= 0 ? "+" : ""}
                          {delta.toFixed(2)}%
                        </em>
                      </div>
                    );
                  })}
                </div>
                {forecast.clamped && (
                  <p className="note">
                    The raw projection fell outside a sane range, so it was capped at ±60%.
                  </p>
                )}
              </article>

              <article className="panel method">
                <h3>How it works</h3>
                <ol>
                  <li>
                    <span>1</span>
                    <div>
                      <strong>Fetch</strong>
                      <p>
                        A serverless function pulls daily closes from Yahoo Finance — the
                        API key-free endpoint, called server-side to avoid CORS.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>2</span>
                    <div>
                      <strong>Fit</strong>
                      <p>
                        An OLS line learns <code>close(t) → close(t+10)</code> on the
                        selected window, in the browser.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>3</span>
                    <div>
                      <strong>Project</strong>
                      <p>
                        The model's 10-day target is interpolated into a path and scored
                        with R² so you can judge the fit.
                      </p>
                    </div>
                  </li>
                </ol>
                <p className="disclaimer">
                  Educational model only — one feature, linear, no news or volume. Not
                  investment advice.
                </p>
              </article>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, TypeScript, Recharts, Vercel</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/01-stock-price-predictor">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
