import { useEffect, useRef, useState, type ReactNode } from "react";

type Live = {
  symbol: string;
  exchange: string;
  currency: string;
  price: number;
  changePct: number;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  live?: Live;
  error?: boolean;
};

const GREETING: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi, I'm **FinBot** 👋\n\nAsk me anything about mutual funds, SIP, stocks, tax, budgeting or any personal-finance topic. I can also pull a **live quote** — try “TCS share price”.",
};

const SUGGESTIONS = [
  "What is SIP and how does it work?",
  "How can I save tax under 80C?",
  "Stocks vs mutual funds — which is better?",
  "How do I make a monthly budget?",
  "What is a P/E ratio?",
  "Explain PPF in simple terms.",
];

const TICKERS = [
  { label: "TCS", query: "TCS share price" },
  { label: "Reliance", query: "Reliance share price" },
  { label: "HDFC Bank", query: "HDFC Bank share price" },
  { label: "Infosys", query: "Infosys share price" },
  { label: "Nifty 50", query: "Nifty today" },
];

const CURRENCY: Record<string, string> = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inline(value: string) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let key = 0;

  const flush = () => {
    if (list.length === 0) return;
    blocks.push(
      <ul key={`list-${key++}`}>
        {list.map((item, index) => (
          <li key={index} dangerouslySetInnerHTML={{ __html: inline(item) }} />
        ))}
      </ul>,
    );
    list = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (/^[-•*]\s+/.test(line)) {
      list.push(line.replace(/^[-•*]\s+/, ""));
      continue;
    }
    flush();
    if (!line) continue;
    blocks.push(<p key={`p-${key++}`} dangerouslySetInnerHTML={{ __html: inline(line) }} />);
  }
  flush();

  return <div className="rich">{blocks}</div>;
}

function money(live: Live) {
  const symbol = CURRENCY[live.currency] || "";
  return `${symbol}${live.price.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function send(raw: string) {
    const content = raw.trim();
    if (!content || loading) return;

    const userMessage: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
    };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(({ role, content: text }) => ({ role, content: text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");

      setMessages((previous) => [
        ...previous,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          live: data.live,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: error instanceof Error ? error.message : "Something went wrong.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="page">
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">₹</span>
          <div>
            <strong>FinBot</strong>
            <span>AI finance assistant</span>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="dot" />
          online · llm + live quotes
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <p className="eyebrow">Kodbud internship · Task 04</p>
          <h1>
            Personal finance, <span>without the jargon.</span>
          </h1>
          <p className="lede">
            A chat assistant for SIP, tax, budgeting and markets — with a server-side LLM
            and a live NSE quote path. Ask a question or type “Reliance share price”.
          </p>
        </section>

        <div className="layout">
          <section className="panel chat">
            <div className="chat-head">
              <div className="chat-title">
                <span className="avatar">₹</span>
                <div>
                  <strong>FinBot</strong>
                  <span>Usually replies in seconds</span>
                </div>
              </div>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setMessages([GREETING]);
                  setInput("");
                }}
              >
                Clear
              </button>
            </div>

            <div className="messages">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={
                    message.role === "user"
                      ? "row user"
                      : message.error
                        ? "row bot error"
                        : "row bot"
                  }
                >
                  {message.role === "assistant" && <span className="mini-avatar">₹</span>}
                  <div className={message.role === "user" ? "bubble user" : "bubble bot"}>
                    {message.live && (
                      <div className="quote">
                        <div className="quote-top">
                          <div>
                            <strong>{message.live.symbol}</strong>
                            <span>{message.live.exchange}</span>
                          </div>
                          <span
                            className={
                              message.live.changePct >= 0 ? "delta up" : "delta down"
                            }
                          >
                            {message.live.changePct >= 0 ? "▲" : "▼"}{" "}
                            {Math.abs(message.live.changePct).toFixed(2)}%
                          </span>
                        </div>
                        <div className="quote-price">{money(message.live)}</div>
                      </div>
                    )}
                    <RichText text={message.content} />
                  </div>
                </div>
              ))}

              {loading && (
                <div className="row bot">
                  <span className="mini-avatar">₹</span>
                  <div className="bubble bot typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="suggestions">
              {SUGGESTIONS.slice(0, 4).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="chip"
                  onClick={() => send(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about SIP, tax, stocks…"
                maxLength={1000}
                autoComplete="off"
              />
              <button type="submit" className="send" disabled={loading || !input.trim()}>
                {loading ? "…" : "↑"}
              </button>
            </form>
          </section>

          <aside className="side">
            <section className="panel side-card">
              <h2>Live prices</h2>
              <p className="side-note">One tap fetches the latest available quote.</p>
              <div className="ticker-list">
                {TICKERS.map((ticker) => (
                  <button
                    key={ticker.label}
                    type="button"
                    className="ticker"
                    onClick={() => send(ticker.query)}
                    disabled={loading}
                  >
                    <span>{ticker.label}</span>
                    <em>quote →</em>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel side-card">
              <h2>What I can help with</h2>
              <ul className="topics">
                <li>Mutual funds &amp; SIP</li>
                <li>Indian tax &amp; 80C</li>
                <li>Stocks, P/E, market cap</li>
                <li>Budgeting &amp; saving</li>
                <li>FD, PPF, NPS</li>
                <li>Insurance &amp; planning</li>
              </ul>
            </section>

            <section className="panel side-card warning">
              <h2>Before you ask</h2>
              <p>
                FinBot is an educational demo. It can be wrong, and quotes are delayed.
                Verify anything before acting on it. Not investment advice.
              </p>
            </section>
          </aside>
        </div>
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, Vercel Functions, Groq, Yahoo Finance</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/04-finbot-ai-chatbot">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
