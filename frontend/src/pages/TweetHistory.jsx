import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import Panel from "../components/Panel.jsx";
import SentimentBadge from "../components/SentimentBadge.jsx";

const filters = ["all", "negative", "neutral", "positive"];

export default function TweetHistory({ history, initialSearch = "", onClearHistory, onToast }) {
  const [search, setSearch] = useState(initialSearch);
  const [filter, setFilter] = useState("all");
  const [confirmClear, setConfirmClear] = useState(false);
  const visibleHistory = useMemo(() => history.filter((item) => {
    const matchesText = !search || item.text.toLowerCase().includes(search.toLowerCase());
    const matchesSentiment = filter === "all" || item.sentiment === filter;
    return matchesText && matchesSentiment;
  }), [filter, history, search]);

  const clearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearHistory();
    setConfirmClear(false);
    onToast({ type: "success", message: "Analysis history cleared from this device." });
  };

  return (
    <div className="page-stack">
      <div className="history-summary"><div><strong>{history.length}</strong><span> saved analyses</span></div><span>Stored privately in this browser</span></div>
      <Panel eyebrow="LOCAL ANALYSIS LOG" title="Tweet history" action={history.length > 0 && (
        <button className={`clear-history ${confirmClear ? "clear-confirm" : ""}`} onClick={clearAll}>
          <Trash2 size={14} />{confirmClear ? "Confirm clear" : "Clear history"}
        </button>
      )}>
        <div className="history-filters">
          <label className="history-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search analyzed tweets…" aria-label="Search analyzed tweets" /></label>
          <div className="filter-tabs" role="group" aria-label="Filter by sentiment">
            {filters.map((item) => <button key={item} className={filter === item ? "filter-active" : ""} onClick={() => setFilter(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}
          </div>
        </div>
        {visibleHistory.length ? (
          <div className="table-scroll">
            <table className="history-table">
              <thead><tr><th scope="col">TWEET</th><th scope="col">SENTIMENT</th><th scope="col">ANALYZED</th></tr></thead>
              <tbody>
                {visibleHistory.map((item) => (
                  <tr key={item.id}>
                    <td><p className="history-tweet">{item.text}</p></td>
                    <td><SentimentBadge sentiment={item.sentiment} /></td>
                    <td className="history-date">{new Date(item.createdAt).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="history-empty"><span className="empty-icon"><Search size={18} /></span><strong>{history.length ? "No matching tweets" : "Your history is clear"}</strong><p>{history.length ? "Try another search or sentiment filter." : "Analyzed tweets will appear here and remain available on this device."}</p></div>
        )}
      </Panel>
    </div>
  );
}
