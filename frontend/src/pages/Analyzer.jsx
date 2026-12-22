import { ArrowRight, Check, Clipboard, LoaderCircle, RotateCcw, Sparkles, WandSparkles } from "lucide-react";
import { useState } from "react";
import Panel from "../components/Panel.jsx";
import SentimentBadge from "../components/SentimentBadge.jsx";
import { EXAMPLE_TWEETS } from "../constants.js";
import { analyzeTweet, getApiError } from "../services/api.js";

export default function Analyzer({ onAnalyzed, onToast }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const analyze = async (event) => {
    event.preventDefault();
    setError("");
    setResult(null);
    if (!text.trim()) {
      setError("Add a passenger tweet before analyzing.");
      return;
    }
    if (text.length > 500) {
      setError("Keep the tweet under 500 characters.");
      return;
    }
    setLoading(true);
    try {
      const prediction = await analyzeTweet(text);
      setResult(prediction);
      onAnalyzed(prediction);
      onToast({ type: "success", message: "Sentiment analysis complete." });
    } catch (requestError) {
      setError(getApiError(requestError));
      onToast({ type: "error", message: getApiError(requestError) });
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setText("");
    setResult(null);
    setError("");
    setCopied(false);
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(`${result.sentiment.toUpperCase()}: ${result.text}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast({ type: "error", message: "Clipboard access is unavailable in this browser." });
    }
  };

  return (
    <div className="page-stack analyzer-page">
      <div className="analyzer-intro">
        <span className="intro-orbit"><Sparkles size={22} /></span>
        <div><h2>One tweet. A clearer signal.</h2><p>Our trained LinearSVC model reads the words behind the journey.</p></div>
        <div className="model-chip"><span className="panel-live-dot" /> MODEL READY <span>·</span> TF-IDF + SVC</div>
      </div>
      <div className="analyzer-grid">
        <Panel eyebrow="SENTIMENT ANALYZER" title="Analyze a passenger tweet" className="analyzer-input-panel">
          <form onSubmit={analyze}>
            <label className="field-label" htmlFor="tweet-input">YOUR TWEET</label>
            <textarea
              id="tweet-input"
              className="tweet-textarea"
              value={text}
              onChange={(event) => { setText(event.target.value); setError(""); }}
              maxLength={500}
              placeholder="Paste or type a tweet about your airline experience…"
              aria-describedby="tweet-counter analyzer-error"
            />
            <div className="textarea-meta">
              <span className={text.length > 450 ? "counter-warning" : ""} id="tweet-counter">{text.length} / 500 characters</span>
              <span>English-language text</span>
            </div>
            {error && <p className="form-error" id="analyzer-error" role="alert">{error}</p>}
            <div className="form-actions">
              <button className="button-primary" type="submit" disabled={loading}>
                {loading ? <><LoaderCircle className="spin" size={17} /> Reading tweet…</> : <><WandSparkles size={17} /> Analyze sentiment <ArrowRight size={15} /></>}
              </button>
              <button className="button-secondary" type="button" onClick={clear}><RotateCcw size={15} /> Clear</button>
            </div>
          </form>
          <div className="example-block">
            <div className="example-heading"><span>TRY AN EXAMPLE</span><span>REAL MODEL OUTPUT</span></div>
            <div className="example-list">
              {EXAMPLE_TWEETS.map((example) => (
                <button key={example.text} type="button" className="example-button" onClick={() => { setText(example.text); setResult(null); setError(""); }}>
                  <span className={`example-dot dot-${example.sentiment}`} />
                  <span>{example.text}</span>
                  <ArrowRight size={13} />
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <Panel eyebrow="MODEL OUTPUT" title="Analysis result" action={result && <button className="icon-action" onClick={copyResult} aria-label="Copy result">{copied ? <Check size={16} /> : <Clipboard size={16} />}</button>} className="result-panel">
          {loading ? (
            <div className="result-loading">
              <div className="loading-orb"><Sparkles size={20} /></div>
              <strong>Reading between the lines</strong>
              <p>Comparing this message against learned language patterns…</p>
              <div className="loading-line"><span /></div>
            </div>
          ) : result ? (
            <div className="prediction-result">
              <div className={`prediction-emblem emblem-${result.sentiment}`}><Sparkles size={23} /></div>
              <p className="result-overline">PREDICTED SENTIMENT</p>
              <div className="result-label"><SentimentBadge sentiment={result.sentiment} /></div>
              <h3 className={`sentiment-word text-${result.sentiment}`}>{result.sentiment}</h3>
              <p className="result-disclaimer">Label predicted by the trained LinearSVC model. No calibrated confidence score is available.</p>
              <div className="result-quote">
                <span>ORIGINAL TWEET</span>
                <p>“{result.text}”</p>
              </div>
              <div className="result-quote cleaned-quote">
                <span>CLEANED MODEL INPUT</span>
                <p>{result.cleaned_text || "Text was empty after preprocessing."}</p>
              </div>
            </div>
          ) : (
            <div className="result-placeholder">
              <div className="placeholder-rings"><span /><span /><span /><Sparkles size={22} /></div>
              <strong>Your analysis will appear here</strong>
              <p>Enter a tweet and run the existing model to see its predicted sentiment.</p>
              <div className="placeholder-tags"><span>Negative</span><span>Neutral</span><span>Positive</span></div>
            </div>
          )}
        </Panel>
      </div>
      <div className="model-note"><span className="note-icon"><Sparkles size={15} /></span><p><strong>About this model</strong> Predictions use your pre-trained TF-IDF + LinearSVC pipeline and the notebook’s exact text-cleaning steps. LinearSVC does not provide calibrated probabilities, so this analyzer does not display a confidence percentage.</p></div>
    </div>
  );
}
