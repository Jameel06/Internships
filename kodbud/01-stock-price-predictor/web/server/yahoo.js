const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const RANGES = new Set(["1mo", "3mo", "6mo", "1y", "2y", "5y", "10y", "max"]);

/**
 * Fetches daily closes for a symbol from Yahoo Finance's public chart endpoint.
 * Yahoo blocks requests without a browser User-Agent, so we always send one.
 */
export async function fetchChart(symbol, range = "5y") {
  const safeRange = RANGES.has(range) ? range : "5y";
  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}` +
    `?range=${safeRange}&interval=1d&includePrePost=false&events=div%2Csplits`;

  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });

  if (!response.ok) {
    const error = new Error(
      response.status === 404
        ? "Symbol not found — check the ticker"
        : `Market data unavailable (${response.status})`,
    );
    error.status = response.status === 404 ? 404 : 502;
    throw error;
  }

  const body = await response.json();
  const result = body?.chart?.result?.[0];
  if (!result) {
    const error = new Error(body?.chart?.error?.description || "No data for that symbol");
    error.status = 404;
    throw error;
  }

  const stamps = result.timestamp || [];
  const closes = result.indicators?.quote?.[0]?.close || [];
  const points = [];
  for (let i = 0; i < stamps.length; i += 1) {
    const close = closes[i];
    if (Number.isFinite(close)) points.push({ t: stamps[i] * 1000, c: close });
  }

  if (points.length < 40) {
    const error = new Error("Not enough price history for this symbol");
    error.status = 422;
    throw error;
  }

  return {
    symbol: result.meta?.symbol || symbol,
    currency: result.meta?.currency || "",
    exchange: result.meta?.fullExchangeName || "",
    price: result.meta?.regularMarketPrice ?? points[points.length - 1].c,
    points,
  };
}
