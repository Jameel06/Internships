import { useEffect, useRef, useState, type ReactNode } from "react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
};

const PROMPTS = [
  "What is a P/E ratio?",
  "How does SIP work?",
  "Explain bull vs bear market.",
  "What is SEBI?",
  "How is GST structured?",
  "Difference between FD and PPF?",
];

const TOPICS = [
  "Stock market basics",
  "SIP & mutual funds",
  "NSE, BSE, SEBI, RBI",
  "GST & income tax",
  "Balance sheet & P&L",
  "Risk & diversification",
];

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inline(value: string) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let key = 0;

  const flush = () => {
    if (list.length === 0) return;
    blocks.push(
      <ul key={`l-${key++}`}>
        {list.map((item, index) => (
          <li key={index} dangerouslySetInnerHTML={{ __html: inline(item) }} />
        ))}
      </ul>,
    );
    list = [];
  };

  for (const raw of text.split("\n")) {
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

function plainText(value: string) {
  return value
    .replace(/[*_`#>]/g, "")
    .replace(/₹/g, " rupees ")
    .replace(/[—–]/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort?.();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function speak(text: string) {
    if (!("speechSynthesis" in window)) {
      setNotice("This browser has no speech synthesis. The text answers still work.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(plainText(text));
    utterance.lang = "en-IN";
    utterance.rate = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((voice) => /en[-_]IN/i.test(voice.lang)) ||
      voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  async function send(raw: string) {
    const content = raw.trim();
    if (!content || busy) return;

    const userMessage: Message = { id: `u-${Date.now()}`, role: "user", content };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput("");
    setNotice(null);
    setBusy(true);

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
        { id: `a-${Date.now()}`, role: "assistant", content: data.reply },
      ]);
      if (autoSpeak) speak(data.reply);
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
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function toggleListening() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const holder = window as any;
    const Recognition = holder.SpeechRecognition || holder.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice(
        "Voice input needs Chrome or Edge. You can still type — the spoken answers work everywhere.",
      );
      return;
    }

    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      let final = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += transcript;
        else interim += transcript;
      }
      if (interim) setInput(interim);
      if (final.trim()) {
        setInput("");
        recognition.stop();
        send(final.trim());
      }
    };

    recognition.onerror = (event: any) => {
      setListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setNotice("Microphone access is blocked. Allow it in the browser, or type instead.");
      } else if (event.error !== "aborted" && event.error !== "no-speech") {
        setNotice("I couldn't catch that. Try again, or type your question.");
      }
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setNotice(null);
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      setNotice("The microphone is already in use. Close other voice apps and retry.");
    }
  }

  const status = listening ? "listening" : speaking ? "speaking" : busy ? "thinking" : "ready";

  return (
    <div className="page">
      <div className="orb orb-a" />
      <div className="orb orb-b" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◉</span>
          <div>
            <strong>FinChat</strong>
            <span>voice finance assistant</span>
          </div>
        </div>
        <div className={`topbar-status ${status}`}>
          <span className="pulse" />
          {status}
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <p className="eyebrow">Kodbud internship · Task 05</p>
          <h1>
            Ask out loud. <span>Get it explained.</span>
          </h1>
          <p className="lede">
            A speech-first finance tutor. Tap the mic and ask about SIP, P/E, tax or the
            market — the answer appears and is read back in a natural voice. Prefer the
            keyboard? Type instead.
          </p>
        </section>

        <div className="layout">
          <section className="panel chat">
            <div className="chat-head">
              <div className="chat-title">
                <span className="avatar">◉</span>
                <div>
                  <strong>FinChat</strong>
                  <span>{listening ? "Listening — speak now" : "Speech in · speech out"}</span>
                </div>
              </div>
              <div className="chat-actions">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={autoSpeak}
                    onChange={(event) => {
                      setAutoSpeak(event.target.checked);
                      if (!event.target.checked && "speechSynthesis" in window) {
                        window.speechSynthesis.cancel();
                      }
                    }}
                  />
                  <span className="toggle-track"><span /></span>
                  Speak replies
                </label>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setMessages([]);
                    setNotice(null);
                    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
                  }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="messages">
              {messages.length === 0 && (
                <div className="welcome">
                  <button
                    type="button"
                    className={listening ? "welcome-mic live" : "welcome-mic"}
                    onClick={toggleListening}
                    aria-label="Start voice input"
                  >
                    <span>{listening ? "■" : "🎙"}</span>
                  </button>
                  <h2>{listening ? "I'm listening…" : "Tap the mic to start"}</h2>
                  <p>
                    Ask a finance question in your own words. Answers are kept short
                    because they are meant to be heard.
                  </p>
                  <div className="welcome-chips">
                    {PROMPTS.slice(0, 4).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="chip"
                        onClick={() => send(prompt)}
                        disabled={busy}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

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
                  {message.role === "assistant" && <span className="mini-avatar">◉</span>}
                  <div className={message.role === "user" ? "bubble user" : "bubble bot"}>
                    <RichText text={message.content} />
                    {message.role === "assistant" && !message.error && (
                      <button
                        type="button"
                        className="speak-btn"
                        onClick={() => speak(message.content)}
                        title="Read this answer aloud"
                      >
                        🔊 Speak
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {busy && (
                <div className="row bot">
                  <span className="mini-avatar">◉</span>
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
              {(messages.length === 0 ? PROMPTS.slice(4) : PROMPTS).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="chip"
                  onClick={() => send(prompt)}
                  disabled={busy}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="composer">
              <button
                type="button"
                className={listening ? "mic listening" : "mic"}
                onClick={toggleListening}
                aria-label={listening ? "Stop listening" : "Start voice input"}
                title={listening ? "Stop listening" : "Ask with your voice"}
              >
                {listening ? "■" : "🎙"}
              </button>
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    send(input);
                  }
                }}
                placeholder={listening ? "Listening…" : "Type, or tap the mic…"}
                maxLength={500}
                autoComplete="off"
              />
              <button
                type="button"
                className="send"
                onClick={() => send(input)}
                disabled={busy || !input.trim()}
              >
                ↑
              </button>
            </div>

            {notice && <p className="notice">{notice}</p>}
          </section>

          <aside className="side">
            <section className="panel side-card">
              <h2>How it works</h2>
              <ol className="steps">
                <li>
                  <span>1</span>
                  <p>Your browser transcribes speech with the Web Speech API.</p>
                </li>
                <li>
                  <span>2</span>
                  <p>A Vercel function sends the question to Llama 3.1 on Groq.</p>
                </li>
                <li>
                  <span>3</span>
                  <p>The reply is rendered and read out with speech synthesis.</p>
                </li>
              </ol>
            </section>

            <section className="panel side-card">
              <h2>What I can explain</h2>
              <ul className="topics">
                {TOPICS.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </section>

            <section className="panel side-card warning">
              <h2>Voice tips</h2>
              <p>
                Use Chrome or Edge for speech input. If the mic is blocked, allow it in
                the site settings — or just type. Answers are educational, not advice.
              </p>
            </section>
          </aside>
        </div>
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, Web Speech API, Groq, Vercel</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/05-finchat-voice-assistant">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
