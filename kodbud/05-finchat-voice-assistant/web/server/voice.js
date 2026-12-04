const SYSTEM_PROMPT = `You are FinBot, a friendly AI finance tutor for Indian users.

You explain:
- Stock market concepts (P/E, EPS, market cap, bull/bear markets)
- Personal finance (budgeting, saving, SIP, mutual funds, FD, PPF)
- Indian finance (NSE, BSE, SEBI, RBI, GST, ITR)
- Accounting basics (balance sheet, P&L, cash flow)
- Investing basics (equity, debt, diversification, risk)

Rules:
- Keep answers to 2-4 short sentences — they may be read aloud.
- Use plain language; define jargon in one clause.
- You do not have live prices. Say so if asked.
- You can do simple calculations; show the formula briefly.
- Never give personalised investment advice.`;

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

function cleanMessages(input) {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item) => item && (item.role === "user" || item.role === "assistant"))
    .filter((item) => typeof item.content === "string" && item.content.trim())
    .slice(-10)
    .map((item) => ({ role: item.role, content: item.content.slice(0, 1500) }));
}

export async function handleChat(payload) {
  const messages = cleanMessages(payload?.messages);
  if (messages.length === 0) {
    return { status: 400, body: { error: "Ask a question first." } };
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
        model: "llama-3.1-8b-instant",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.7,
        max_tokens: 320,
      }),
    });
  } catch {
    return { status: 502, body: { error: "Could not reach the AI service. Try again." } };
  }

  if (!response.ok) {
    return {
      status: 502,
      body: {
        error:
          response.status === 429
            ? "The AI service is rate-limited right now. Try again in a moment."
            : `The AI service returned ${response.status}.`,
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
