import { fetchChart } from "../server/yahoo.js";

export default async function handler(req, res) {
  const symbol = String(req.query.symbol || "").trim().toUpperCase();
  const range = String(req.query.range || "5y");

  if (!/^[A-Z0-9.^=-]{1,20}$/.test(symbol)) {
    return res.status(400).json({ error: "Enter a valid ticker symbol" });
  }

  try {
    const data = await fetchChart(symbol, range);
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.status || 502).json({ error: err.message || "Market data unavailable" });
  }
}
