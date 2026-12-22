import { ArrowUpRight, Database, Hash, Info } from "lucide-react";
import Panel from "../components/Panel.jsx";
import ConnectionNotice from "../components/ConnectionNotice.jsx";
import LoadingState from "../components/LoadingState.jsx";
import SentimentDonut from "../charts/SentimentDonut.jsx";
import SentimentBarChart from "../charts/SentimentBarChart.jsx";
import AirlineComparisonChart from "../charts/AirlineComparisonChart.jsx";
import NegativeReasonChart from "../charts/NegativeReasonChart.jsx";
import TimelineChart from "../charts/TimelineChart.jsx";

export default function Analytics({ analytics, onNavigate }) {
  const { stats, airlines, negativeReasons, loading, error, refresh } = analytics;
  if (loading && !stats) return <LoadingState label="Loading dataset insights…" />;
  return (
    <div className="page-stack">
      {error && <ConnectionNotice message={error} onRetry={refresh} />}
      <div className="analytics-summary">
        <div className="summary-item"><span className="summary-icon violet-icon"><Database size={16} /></span><div><span>DATASET VOLUME</span><strong>{stats?.total_tweets?.toLocaleString() || "—"} <small>tweets</small></strong></div></div>
        <div className="summary-item"><span className="summary-icon blue-icon"><Hash size={16} /></span><div><span>AIRLINES INCLUDED</span><strong>{airlines.length || "—"} <small>carriers</small></strong></div></div>
        <div className="summary-item"><span className="summary-icon amber-icon"><Info size={16} /></span><div><span>MODEL ACCURACY</span><strong>~80% <small>test split</small></strong></div></div>
      </div>
      <div className="dashboard-grid dashboard-grid-main">
        <Panel eyebrow="DATASET COMPOSITION" title="Sentiment distribution">
          {stats ? <SentimentDonut stats={stats} /> : <p className="empty-chart">Dataset is unavailable.</p>}
        </Panel>
        <Panel eyebrow="OBSERVATION WINDOW" title="Daily tweet activity" action={<span className="panel-meta">ALL DATES</span>}>
          {stats?.timeline?.length ? <div className="chart-area chart-area-tall"><TimelineChart timeline={stats.timeline} /></div> : <p className="empty-chart">No timeline data available.</p>}
        </Panel>
      </div>
      <div className="dashboard-grid dashboard-grid-secondary">
        <Panel eyebrow="CLASS COUNTS" title="Sentiment comparison">
          <div className="chart-area chart-area-medium"><SentimentBarChart stats={stats} /></div>
        </Panel>
        <Panel eyebrow="NEGATIVE FLIGHT EXPERIENCE" title="Most common negative reasons">
          <div className="chart-area chart-area-medium"><NegativeReasonChart reasons={negativeReasons} limit={7} /></div>
        </Panel>
      </div>
      <Panel eyebrow="SIX AIRLINES · THREE SENTIMENTS" title="Airline-wise sentiment">
        <div className="chart-area chart-area-wide"><AirlineComparisonChart airlines={airlines} /></div>
        <button className="text-action chart-link" onClick={() => onNavigate("airlines")}>Open airline insights <ArrowUpRight size={14} /></button>
      </Panel>
      <p className="data-footnote">All charts are calculated from the original Tweets.csv dataset. Model accuracy is the approximate held-out score reported by the project.</p>
    </div>
  );
}
