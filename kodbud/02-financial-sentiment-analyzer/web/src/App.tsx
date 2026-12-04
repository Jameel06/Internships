import { useMemo, useState } from "react";
import { analyze, SAMPLES, type Label } from "./sentiment";

const LABEL_ICON: Record<Label, string> = {
  Bullish: "▲",
  Bearish: "▼",
  Neutral: "◆",
};

function signed(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}`;
}

export default function App() {
  const [text, setText] = useState(SAMPLES[0]);
  const result = useMemo(() => analyze(text), [text]);
  const empty = result.words === 0;

  const tone = empty ? "neutral" : result.label.toLowerCase();
  const marker = Math.max(0, Math.min(100, (result.score + 100) / 2));

  return (
    <div className="page">
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◑</span>
          <div>
            <strong>Tone</strong>
            <span>financial sentiment</span>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="pulse" />
          finance-aware lexicon · v2
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <p className="eyebrow">Kodbud internship · Task 02</p>
          <h1>
            What is this headline <span>really</span> saying?
          </h1>
          <p className="lede">
            Paste a financial headline or paragraph. Tone scores the language, handles
            negation and intensifiers, and shows every cue that moved the verdict — so
            you can disagree with it.
          </p>
        </section>

        <div className="layout">
          <section className="panel composer">
            <div className="composer-head">
              <label htmlFor="headline">Headline or snippet</label>
              <span className={empty ? "live-dot idle" : "live-dot"}>
                {empty ? "waiting" : "live"}
              </span>
            </div>
            <textarea
              id="headline"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="e.g. Infosys raises guidance after strong demand for AI services…"
              rows={6}
              spellCheck={false}
            />
            <div className="composer-foot">
              <span>{text.trim().length} characters</span>
              <button type="button" className="ghost" onClick={() => setText("")}>
                Clear
              </button>
            </div>

            <p className="samples-label">Try a sample</p>
            <div className="samples">
              {SAMPLES.map((sample, index) => (
                <button
                  key={sample}
                  type="button"
                  className={sample === text ? "sample active" : "sample"}
                  onClick={() => setText(sample)}
                >
                  {index === 0 ? "Earnings beat" : index === 1 ? "Market crash" : index === 2 ? "Mixed" : index === 3 ? "Negated" : "Flat profit"}
                </button>
              ))}
            </div>
          </section>

          <section className={`panel verdict ${tone}`}>
            <div className="verdict-head">
              <span className="verdict-label">
                {empty ? "Awaiting text" : result.label}
              </span>
              <span className="verdict-icon">{empty ? "◇" : LABEL_ICON[result.label]}</span>
            </div>

            <div className="verdict-score">
              <strong>{empty ? "—" : signed(result.score)}</strong>
              <span>sentiment score · −100 to +100</span>
            </div>

            <div className="meter">
              <div className="meter-track">
                <span className="meter-mid" />
                {!empty && <span className="meter-marker" style={{ left: `${marker}%` }} />}
              </div>
              <div className="meter-labels">
                <span>Bearish</span>
                <span>Neutral</span>
                <span>Bullish</span>
              </div>
            </div>

            <div className="verdict-stats">
              <div>
                <span>Confidence</span>
                <strong>{empty ? "—" : `${result.confidence}%`}</strong>
              </div>
              <div>
                <span>Cues</span>
                <strong>{result.positives + result.negatives}</strong>
              </div>
              <div>
                <span>Words</span>
                <strong>{result.words}</strong>
              </div>
            </div>

            <div className="balance">
              <div className="balance-row">
                <span>Bullish cues</span>
                <b className="pos">{result.positives}</b>
              </div>
              <div className="balance-bar">
                <span
                  className="balance-fill pos"
                  style={{
                    width: `${result.positives + result.negatives === 0 ? 0 : (result.positives / (result.positives + result.negatives)) * 100}%`,
                  }}
                />
              </div>
              <div className="balance-row">
                <span>Bearish cues</span>
                <b className="neg">{result.negatives}</b>
              </div>
            </div>
          </section>
        </div>

        <div className="layout lower">
          <section className="panel cues">
            <div className="panel-head">
              <h2>What moved the score</h2>
              <span>{result.matches.length} unique cue{result.matches.length === 1 ? "" : "s"}</span>
            </div>

            {empty && <p className="muted">Type something to see the cue breakdown.</p>}

            {!empty && result.matches.length === 0 && (
              <p className="muted">
                No finance-specific cues found. The text reads as neutral — or uses
                vocabulary outside this lexicon.
              </p>
            )}

            <div className="cue-list">
              {result.matches.map((match) => {
                const positive = match.weight > 0;
                const width = Math.min(100, (Math.abs(match.weight) / 4.5) * 100);
                return (
                  <div className="cue" key={match.term}>
                    <div className="cue-top">
                      <span className={positive ? "cue-term pos" : "cue-term neg"}>
                        {match.term}
                        {match.count > 1 && <em>×{match.count}</em>}
                        {match.negated && <i>negated</i>}
                      </span>
                      <span className={positive ? "cue-weight pos" : "cue-weight neg"}>
                        {signed(match.weight)}
                      </span>
                    </div>
                    <div className="cue-bar">
                      <span
                        className={positive ? "cue-fill pos" : "cue-fill neg"}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="stack">
            <section className="panel breakdown">
              <div className="panel-head">
                <h2>Sentence by sentence</h2>
                <span>{result.sentences.length || 0}</span>
              </div>
              {result.sentences.length === 0 && <p className="muted">Nothing to break down yet.</p>}
              <div className="sentence-list">
                {result.sentences.map((sentence, index) => (
                  <div className="sentence" key={`${sentence.text}-${index}`}>
                    <span className={`sentence-dot ${sentence.label.toLowerCase()}`} />
                    <p>{sentence.text}</p>
                    <b className={sentence.score >= 0 ? "pos" : "neg"}>
                      {sentence.score > 0 ? "+" : ""}
                      {sentence.score}
                    </b>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel method">
              <h2>How it works</h2>
              <ul>
                <li>
                  <strong>Phrase first.</strong> “Profit warning” is scored as one bearish
                  cue, not as “profit” plus “warning”.
                </li>
                <li>
                  <strong>Negation &amp; degree.</strong> “Denies a profit warning” flips
                  sign; “sharply” and “slightly” scale the cue.
                </li>
                <li>
                  <strong>Bounded output.</strong> Raw weights pass through{" "}
                  <code>tanh</code>, so the score stays inside −100…+100 and a 200-word
                  article cannot drown a 10-word headline.
                </li>
              </ul>
              <p className="model-note">
                The original internship prototype was a TF-IDF + logistic-regression
                model trained on 20 headlines. That was too small to generalise, so this
                version uses an explicit finance lexicon. The 20-row training set is kept
                in <code>data/data.csv</code> for reference.
              </p>
              <p className="disclaimer">
                Educational tool, not investment advice. Lexicons miss sarcasm, context
                and numbers.
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, TypeScript, Vite, Vercel</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/02-financial-sentiment-analyzer">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
