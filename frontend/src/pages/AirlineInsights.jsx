import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, Plane, ThumbsDown, Users, Smile, Minus } from "lucide-react";
import Panel from "../components/Panel.jsx";
import StatCard from "../components/StatCard.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ConnectionNotice from "../components/ConnectionNotice.jsx";
import SentimentDonut from "../charts/SentimentDonut.jsx";
import NegativeReasonChart from "../charts/NegativeReasonChart.jsx";
import AirlineComparisonChart from "../charts/AirlineComparisonChart.jsx";
import { getNegativeReasons } from "../services/api.js";

export default function AirlineInsights({ analytics }) {
  const { airlines, loading, error, refresh } = analytics;
  const [selectedName, setSelectedName] = useState("");
  const [reasons, setReasons] = useState([]);
  const [reasonsError, setReasonsError] = useState("");

  useEffect(() => {
    if (!selectedName && airlines.length) setSelectedName(airlines[0].airline);
  }, [airlines, selectedName]);

  useEffect(() => {
    if (!selectedName) return;
    let active = true;
    getNegativeReasons(selectedName)
      .then((response) => { if (active) { setReasons(response.reasons); setReasonsError(""); } })
      .catch(() => { if (active) setReasonsError("Could not load negative reasons for this airline."); });
    return () => { active = false; };
  }, [selectedName]);

  const selected = useMemo(() => airlines.find((airline) => airline.airline === selectedName), [airlines, selectedName]);
  if (loading && !airlines.length) return <LoadingState label="Loading airline performance…" />;

  return (
    <div className="page-stack">
      {error && <ConnectionNotice message={error} onRetry={refresh} />}
      <div className="airline-hero">
        <div className="airline-hero-icon"><Plane size={20} /></div>
        <div><span>SELECTED AIRLINE</span><strong>{selectedName || "Select an airline"}</strong></div>
        <label className="select-shell">
          <span className="sr-only">Select an airline</span>
          <select value={selectedName} onChange={(event) => setSelectedName(event.target.value)}>
            {airlines.map((airline) => <option key={airline.airline} value={airline.airline}>{airline.airline}</option>)}
          </select>
          <ChevronDown size={16} />
        </label>
      </div>
      {selected && (
        <>
          <div className="stats-grid airline-stats-grid">
            <StatCard label="Total tweets" value={selected.total_tweets} percentage={(selected.total_tweets / (analytics.stats?.total_tweets || 1)) * 100} Icon={Users} tone="violet" />
            <StatCard label="Negative" value={selected.negative} percentage={selected.percentages.negative} Icon={ThumbsDown} tone="rose" />
            <StatCard label="Neutral" value={selected.neutral} percentage={selected.percentages.neutral} Icon={Minus} tone="amber" />
            <StatCard label="Positive" value={selected.positive} percentage={selected.percentages.positive} Icon={Smile} tone="mint" />
          </div>
          <div className="dashboard-grid dashboard-grid-main">
            <Panel eyebrow={`${selected.airline.toUpperCase()} · MOOD MIX`} title="Sentiment breakdown" action={<span className="panel-meta">{selected.total_tweets.toLocaleString()} TWEETS</span>}>
              <SentimentDonut values={{ negative: selected.negative, neutral: selected.neutral, positive: selected.positive }} total={selected.total_tweets} />
            </Panel>
            <Panel eyebrow="NEGATIVE REVIEWS" title="What went wrong?" action={<span className="panel-meta">ACTUAL REASONS</span>}>
              {reasonsError ? <p className="chart-error">{reasonsError}</p> : reasons.length ? <div className="chart-area chart-area-tall"><NegativeReasonChart reasons={reasons} limit={7} /></div> : <p className="empty-chart">No labeled negative reasons for this airline.</p>}
            </Panel>
          </div>
          <Panel eyebrow="CARRIER BENCHMARK" title="How airlines compare" action={<span className="panel-meta"><ArrowUpRight size={13} /> DATASET-WIDE</span>}>
            <div className="chart-area chart-area-wide"><AirlineComparisonChart airlines={airlines} selected={selectedName} /></div>
          </Panel>
          {reasons.length > 0 && <p className="data-footnote">Negative reasons reflect the source dataset labels for {selected.airline}; the chart ranks categories by tweet count.</p>}
        </>
      )}
    </div>
  );
}
