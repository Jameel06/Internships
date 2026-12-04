import { useMemo, useState } from "react";
import { classify, DATASET, METRICS, MODEL, SAMPLES } from "./classifier";

function percent(value: number, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

export default function App() {
  const [text, setText] = useState(SAMPLES[0].text);
  const result = useMemo(() => classify(text), [text]);

  const empty = result.tokens === 0;
  const probability = Math.round(result.probability * 100);
  const spam = !empty && result.spam;
  const tone = empty ? "idle" : spam ? "spam" : "ham";
  const maxContribution = Math.max(
    0.8,
    ...result.signals.map((signal) => Math.abs(signal.contribution)),
  );

  return (
    <div className="page">
      <div className="orb orb-a" />
      <div className="orb orb-b" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">⌁</span>
          <div>
            <strong>Sift</strong>
            <span>spam classifier</span>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="pulse" />
          runs on-device · no API
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <p className="eyebrow">Kodbud internship · Task 03</p>
          <h1>
            Is this message <span>a scam?</span>
          </h1>
          <p className="lede">
            A Naive Bayes classifier trained on 5,594 real SMS messages, shipped as a
            55 KB model. Paste anything — the message never leaves your browser, and the
            words behind the verdict are shown.
          </p>
        </section>

        <div className="layout">
          <section className="panel composer">
            <div className="composer-head">
              <label htmlFor="message">Message</label>
              <span className={empty ? "live idle" : "live"}>{empty ? "waiting" : "scored"}</span>
            </div>
            <textarea
              id="message"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={6}
              spellCheck={false}
              placeholder="Paste an SMS or email subject…"
            />
            <div className="composer-foot">
              <span>
                {text.trim().length} characters · {result.tokens} tokens
              </span>
              <button type="button" className="ghost" onClick={() => setText("")}>
                Clear
              </button>
            </div>

            <p className="samples-label">Try a sample</p>
            <div className="samples">
              {SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  className={sample.text === text ? "sample active" : "sample"}
                  onClick={() => setText(sample.text)}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </section>

          <section className={`panel verdict ${tone}`}>
            <div className="verdict-head">
              <span className="verdict-label">
                {empty ? "Awaiting a message" : spam ? "Likely spam" : "Looks legitimate"}
              </span>
              <span className="verdict-icon">{empty ? "◇" : spam ? "⚠" : "✓"}</span>
            </div>

            <div className="verdict-score">
              <strong>{empty ? "—" : `${probability}%`}</strong>
              <span>spam probability</span>
            </div>

            <div className="prob">
              <div className="prob-track">
                <span className="prob-mid" />
                {!empty && <span className="prob-marker" style={{ left: `${probability}%` }} />}
              </div>
              <div className="prob-labels">
                <span>Clean</span>
                <span>50%</span>
                <span>Spam</span>
              </div>
            </div>

            <div className="verdict-stats">
              <div>
                <span>Decision</span>
                <strong>{empty ? "—" : spam ? "Spam" : "Ham"}</strong>
              </div>
              <div>
                <span>Known words</span>
                <strong>
                  {result.known}/{result.tokens || 0}
                </strong>
              </div>
              <div>
                <span>Raw score</span>
                <strong>{empty ? "—" : result.score.toFixed(2)}</strong>
              </div>
            </div>

            <p className="threshold-note">
              Anything above <strong>50%</strong> is flagged. The score is{" "}
              <code>log-odds</code>, so 0 is the decision boundary.
            </p>
          </section>
        </div>

        <div className="layout lower">
          <section className="panel signals">
            <div className="panel-head">
              <h2>What the model saw</h2>
              <span>top {result.signals.length || 0} weighted words</span>
            </div>

            {empty && <p className="muted">Add a message to see the token contributions.</p>}

            {!empty && result.signals.length === 0 && (
              <p className="muted">
                None of these words appear in the model's 3,702-word vocabulary. The
                verdict falls back to the class prior — treat it as uncertain.
              </p>
            )}

            <div className="signal-list">
              {result.signals.map((signal) => {
                const towardsSpam = signal.contribution > 0;
                return (
                  <div className="signal" key={signal.token}>
                    <span className={towardsSpam ? "signal-token spam" : "signal-token ham"}>
                      {signal.token}
                    </span>
                    <div className="signal-bar">
                      <span
                        className={towardsSpam ? "signal-fill spam" : "signal-fill ham"}
                        style={{
                          width: `${(Math.abs(signal.contribution) / maxContribution) * 100}%`,
                        }}
                      />
                    </div>
                    <b className={towardsSpam ? "spam" : "ham"}>
                      {signal.contribution > 0 ? "+" : ""}
                      {signal.contribution.toFixed(2)}
                    </b>
                  </div>
                );
              })}
            </div>

            {!empty && result.signals.length > 0 && (
              <p className="signal-legend">
                <span className="dot spam" /> pushes towards spam
                <span className="dot ham" /> pushes towards ham
              </p>
            )}
          </section>

          <section className="panel model">
            <div className="panel-head">
              <h2>The model</h2>
              <span>{DATASET.vocab.toLocaleString()} features</span>
            </div>

            <div className="metric-grid">
              <div className="metric">
                <span>Accuracy</span>
                <strong>{percent(METRICS.accuracy)}</strong>
              </div>
              <div className="metric">
                <span>Precision</span>
                <strong>{percent(METRICS.precision)}</strong>
              </div>
              <div className="metric">
                <span>Recall</span>
                <strong>{percent(METRICS.recall)}</strong>
              </div>
              <div className="metric">
                <span>F1</span>
                <strong>{percent(METRICS.f1)}</strong>
              </div>
            </div>

            <p className="metric-note">
              Held-out test set · {DATASET.test.toLocaleString()} messages never seen
              during training.
            </p>

            <div className="confusion">
              <div className="confusion-cell good">
                <span>True ham</span>
                <strong>{METRICS.tn}</strong>
              </div>
              <div className="confusion-cell bad">
                <span>False spam</span>
                <strong>{METRICS.fp}</strong>
              </div>
              <div className="confusion-cell bad">
                <span>Missed spam</span>
                <strong>{METRICS.fn}</strong>
              </div>
              <div className="confusion-cell good">
                <span>True spam</span>
                <strong>{METRICS.tp}</strong>
              </div>
            </div>

            <dl className="facts">
              <div>
                <dt>Training corpus</dt>
                <dd>{DATASET.total.toLocaleString()} SMS · {DATASET.spam.toLocaleString()} spam</dd>
              </div>
              <div>
                <dt>Model file</dt>
                <dd>{(JSON.stringify(MODEL).length / 1024).toFixed(0)} KB JSON</dd>
              </div>
              <div>
                <dt>Algorithm</dt>
                <dd>Multinomial Naive Bayes, Laplace α = 1</dd>
              </div>
            </dl>

            <p className="model-note">
              Training is reproducible: <code>npm run train</code> rebuilds the JSON from{" "}
              <code>data/spam.csv</code>. The script in <code>tools/train.mjs</code> uses
              the same tokeniser as the app, so there is no train/serve skew.
            </p>
          </section>
        </div>

        <section className="panel method">
          <h2>Why Naive Bayes fits this task</h2>
          <div className="method-grid">
            <div>
              <strong>1 · Count the evidence</strong>
              <p>
                Each word carries a log-odds weight learned from the corpus. “free”,
                “prize” and “txt” lean spam; “lunch”, “meeting” and “report” lean ham.
              </p>
            </div>
            <div>
              <strong>2 · Add them up</strong>
              <p>
                The weights of the words present are summed with the class prior. A
                positive total means spam. Repetition counts, with sublinear scaling.
              </p>
            </div>
            <div>
              <strong>3 · Squash to a probability</strong>
              <p>
                A logistic curve turns the log-odds into 0–100%, giving a calibrated
                confidence instead of a bare label.
              </p>
            </div>
          </div>
          <p className="disclaimer">
            Trained on an English SMS corpus from 2011 — slang, languages and new scam
            patterns drift over time. Good enough for a demo, not a production filter.
          </p>
        </section>
      </main>

      <footer className="footer">
        <span>Built by Mohd Jameel · React, TypeScript, Naive Bayes, Vercel</span>
        <a href="https://github.com/Jameel06/Internships/tree/main/kodbud/03-spam-message-classifier">
          Source ↗
        </a>
      </footer>
    </div>
  );
}
