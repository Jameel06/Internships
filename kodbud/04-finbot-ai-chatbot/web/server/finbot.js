const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

/** Common Indian names → NSE tickers. */
export const STOCK_MAP = {
  "tata consultancy": "TCS.NS",
  tcs: "TCS.NS",
  infosys: "INFY.NS",
  infy: "INFY.NS",
  reliance: "RELIANCE.NS",
  "hdfc bank": "HDFCBANK.NS",
  hdfc: "HDFCBANK.NS",
  "icici bank": "ICICIBANK.NS",
  icici: "ICICIBANK.NS",
  wipro: "WIPRO.NS",
  "state bank": "SBIN.NS",
  sbi: "SBIN.NS",
  "bajaj finance": "BAJFINANCE.NS",
  bajaj: "BAJFINANCE.NS",
  adani: "ADANIENT.NS",
  kotak: "KOTAKBANK.NS",
  "axis bank": "AXISBANK.NS",
  axis: "AXISBANK.NS",
  "l&t": "LT.NS",
  larsen: "LT.NS",
  maruti: "MARUTI.NS",
  "asian paints": "ASIANPAINT.NS",
  hul: "HINDUNILVR.NS",
  "hindustan unilever": "HINDUNILVR.NS",
  itc: "ITC.NS",
  titan: "TITAN.NS",
  nestle: "NESTLEIND.NS",
  ongc: "ONGC.NS",
  ntpc: "NTPC.NS",
  powergrid: "POWERGRID.NS",
  "sun pharma": "SUNPHARMA.NS",
  sunpharma: "SUNPHARMA.NS",
  "dr reddy": "DRREDDY.NS",
  drreddy: "DRREDDY.NS",
  cipla: "CIPLA.NS",
  ultratech: "ULTRACEMCO.NS",
  nifty: "^NSEI",
  sensex: "^BSESN",
};

const PRICE_WORDS = [
  "price", "rate", "trading", "share price", "stock price", "current price",
  "latest price", "today", "now", "live", "how much", "quote",
];

export function detectTicker(message) {
  const text = message.toLowerCase();
  if (!PRICE_WORDS.some((word) => text.includes(word))) return null;
  const names = Object.keys(STOCK_MAP).sort((a, b) => b.length - a.length);
  for (const name of names) {
    if (text.includes(name)) return STOCK_MAP[name];
  }
  return null;
}

export async function fetchPrice(ticker) {
  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}` +
    `?range=5d&interval=1d&includePrePost=false`;
  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Quote unavailable (${response.status})`);
  const body = await response.json();
  const meta = body?.chart?.result?.[0]?.meta;
  if (!meta?.regularMarketPrice) throw new Error("No price for that symbol");

  const price = meta.regularMarketPrice;
  const previous = meta.chartPreviousClose || meta.previousClose || price;
  return {
    symbol: meta.symbol || ticker,
    exchange: meta.fullExchangeName || "NSE",
    currency: meta.currency || "INR",
    price,
    changePct: previous ? ((price - previous) / previous) * 100 : 0,
  };
}

const SYSTEM_PROMPT = `You are FinBot, an expert AI assistant specialised in personal finance for Indian users.

You help with:
- Mutual funds and SIP (Systematic Investment Plan)
- Stock market basics and investing
- Personal budgeting and saving
- Tax planning and GST basics
- FD, PPF, NPS and other options
- Insurance and financial planning

Rules:
- Use simple, clear language and short paragraphs.
- Use Indian context: ₹, NSE/BSE, SEBI, RBI, Indian tax rules.
- Keep answers concise but complete; bullet points are welcome.
- If asked something outside finance, politely redirect.
- Add a one-line reminder that this is educational, not investment advice.
- Never invent live prices. The system supplies a live quote separately when asked.`;

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

function cleanMessages(input) {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item) => item && (item.role === "user" || item.role === "assistant"))
    .filter((item) => typeof item.content === "string" && item.content.trim())
    .slice(-12)
    .map((item) => ({ role: item.role, content: item.content.slice(0, 2000) }));
}

export async function handleChat(payload) {
  const messages = cleanMessages(payload?.messages);
  if (messages.length === 0) {
    return { status: 400, body: { error: "Send a message first." } };
  }

  const last = messages[messages.length - 1].content;
  const ticker = detectTicker(last);

  if (ticker) {
    try {
      const live = await fetchPrice(ticker);
      const direction = live.changePct >= 0 ? "up" : "down";
      return {
        status: 200,
        body: {
          reply:
            `**${live.symbol}** is trading at **${live.currency === "INR" ? "₹" : ""}` +
            `${live.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}**, ` +
            `${direction} ${Math.abs(live.changePct).toFixed(2)}% versus the previous close ` +
            `on ${live.exchange}. Prices are delayed and for information only.`,
          live,
        },
      };
    } catch {
      // Fall through to the model if the quote source is unavailable.
    }
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return {
      status: 503,
      body: {
        error:
          "The AI key is not configured. Add GROQ_API_KEY in the Vercel project settings and redeploy.",
        code: "missing_key",
      },
    };
  }

  let response;
  try {
    response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });
  } catch {
    return { status: 502, body: { error: "Could not reach the AI service. Try again." } };
  }

  if (!response.ok) {
    const detail = await response.text();
    return {
      status: 502,
      body: {
        error:
          response.status === 429
            ? "The AI service is rate-limited right now. Try again in a moment."
            : `The AI service returned ${response.status}.`,
        detail: detail.slice(0, 300),
      },
    };
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    return { status: 502, body: { error: "The AI returned an empty answer." } };
  }
  return { status: 200, body: { reply } };
}
