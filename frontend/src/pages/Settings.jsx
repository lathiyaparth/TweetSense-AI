import { useState } from "react";
import { CheckCircle2, Database, Moon, Sun, Trash2, TriangleAlert } from "lucide-react";
import Panel from "../components/Panel.jsx";

export default function Settings({ theme, onToggleTheme, health, onClearHistory, historyCount, onRefresh, onToast }) {
  const [confirmClear, setConfirmClear] = useState(false);
  const modelReady = health?.model_available;
  const dataReady = health?.dataset_available;

  const clearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearHistory();
    setConfirmClear(false);
    onToast({ type: "success", message: "Local analysis history cleared." });
  };

  return (
    <div className="page-stack settings-page">
      <Panel eyebrow="APPEARANCE" title="Interface preferences">
        <div className="setting-row">
          <div className="setting-symbol"><Moon size={18} /></div>
          <div className="setting-copy"><strong>Theme</strong><p>Choose the look that works best for your workspace.</p></div>
          <button className="theme-choice" onClick={onToggleTheme}><span>{theme === "dark" ? <Moon size={14} /> : <Sun size={14} />}{theme === "dark" ? "Dark" : "Light"} mode</span><span className="theme-choice-change">Switch</span></button>
        </div>
      </Panel>
      <Panel eyebrow="CONNECTIONS" title="Model & dataset status" action={<button className="text-action" onClick={onRefresh}>Refresh status</button>}>
        <div className="status-list">
          <div className="status-row"><span className={`service-icon ${modelReady ? "service-ready" : "service-down"}`}><CheckCircle2 size={17} /></span><div><strong>Trained sentiment model</strong><p>TF-IDF + LinearSVC · loaded once at backend startup</p></div><span className={`service-state ${modelReady ? "state-ready" : "state-down"}`}>{modelReady ? "CONNECTED" : "UNAVAILABLE"}</span></div>
          <div className="status-row"><span className={`service-icon ${dataReady ? "service-ready" : "service-down"}`}><Database size={17} /></span><div><strong>Airline tweet dataset</strong><p>{health?.dataset_records?.toLocaleString() || "—"} source records · Tweets.csv</p></div><span className={`service-state ${dataReady ? "state-ready" : "state-down"}`}>{dataReady ? "CONNECTED" : "UNAVAILABLE"}</span></div>
        </div>
        <div className="settings-notice"><TriangleAlert size={16} /><p>LinearSVC does not produce calibrated probabilities. TweetSense displays the predicted class only and does not invent confidence values.</p></div>
      </Panel>
      <Panel eyebrow="YOUR DATA" title="Local history">
        <div className="setting-row">
          <div className="setting-symbol"><Database size={18} /></div>
          <div className="setting-copy"><strong>{historyCount} analyzed tweets saved</strong><p>Stored in this browser using localStorage. No account or remote history service is used.</p></div>
          <button className={`clear-history ${confirmClear ? "clear-confirm" : ""}`} disabled={!historyCount} onClick={clearHistory}><Trash2 size={14} />{confirmClear ? "Confirm clear" : "Clear history"}</button>
        </div>
      </Panel>
      <p className="settings-version">TWEETSENSE AI <span>·</span> DATA EXPLORATION BUILD</p>
    </div>
  );
}
