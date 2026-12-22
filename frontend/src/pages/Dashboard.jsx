import {
  ArrowRight, ArrowUpRight, CircleDot, Heart, MessageSquareText, Sparkles, ThumbsDown,
} from "lucide-react";
import Panel from "../components/Panel.jsx";
import SentimentBadge from "../components/SentimentBadge.jsx";
import StatCard from "../components/StatCard.jsx";
import ConnectionNotice from "../components/ConnectionNotice.jsx";
import LoadingState from "../components/LoadingState.jsx";
import SentimentDonut from "../charts/SentimentDonut.jsx";
import TimelineChart from "../charts/TimelineChart.jsx";
import AirlineComparisonChart from "../charts/AirlineComparisonChart.jsx";

function RecentTweet({ item }) {
  return (
    <div className="recent-row">
      <span className="recent-dot" />
      <div className="recent-copy">
        <p>{item.text}</p>
        <span>{new Date(item.createdAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      <SentimentBadge sentiment={item.sentiment} compact />
    </div>
  );
}

export default function Dashboard({ analytics, history, onNavigate }) {
  const { stats, airlines, loading, error, refresh } = analytics;
  const cards = [
    { label: "Total tweets", value: stats?.total_tweets, percentage: 100, Icon: MessageSquareText, tone: "violet" },
    { label: "Negative", value: stats?.negative_tweets, percentage: stats?.percentages?.negative, Icon: ThumbsDown, tone: "rose" },
    { label: "Neutral", value: stats?.neutral_tweets, percentage: stats?.percentages?.neutral, Icon: CircleDot, tone: "amber" },
    { label: "Positive", value: stats?.positive_tweets, percentage: stats?.percentages?.positive, Icon: Heart, tone: "mint" },
  ];

  return (
    <div className="page-stack">
      {error && <ConnectionNotice message={error} onRetry={refresh} />}
      <div className="stats-grid">
        {cards.map((card) => <StatCard key={card.label} {...card} />)}
      </div>
      <div className="dashboard-grid dashboard-grid-main">
        <Panel eyebrow="AUDIENCE MOOD" title="Sentiment distribution" action={<span className="panel-meta">FULL DATASET</span>}>
          {loading && !stats ? <LoadingState /> : stats ? <SentimentDonut stats={stats} /> : <p className="empty-chart">Dataset analytics are unavailable.</p>}
        </Panel>
        <Panel eyebrow="VOLUME OVER TIME" title="Tweet activity" action={<span className="panel-meta"><span className="panel-live-dot" /> 2015 DATASET</span>}>
          {loading && !stats ? <LoadingState /> : stats?.timeline?.length ? <div className="chart-area chart-area-tall"><TimelineChart timeline={stats.timeline} /></div> : <p className="empty-chart">No timeline data available.</p>}
        </Panel>
      </div>
      <div className="dashboard-grid dashboard-grid-secondary">
        <Panel eyebrow="AIRLINE COMPARISON" title="What passengers are saying" action={<button className="text-action" onClick={() => onNavigate("airlines")}>Explore airlines <ArrowRight size={14} /></button>}>
          {airlines.length ? <div className="chart-area chart-area-medium"><AirlineComparisonChart airlines={airlines} /></div> : <LoadingState />}
          <div className="chart-footnote"><span><i className="legend-dot dot-negative" /> Negative</span><span><i className="legend-dot dot-neutral" /> Neutral</span><span><i className="legend-dot dot-positive" /> Positive</span></div>
        </Panel>
        <Panel eyebrow="RECENT ACTIVITY" title="Your latest analyses" action={<button className="icon-action" onClick={() => onNavigate("history")} aria-label="View all tweet history"><ArrowUpRight size={16} /></button>}>
          {history.length ? (
            <div className="recent-list">{history.slice(0, 4).map((item) => <RecentTweet key={item.id} item={item} />)}</div>
          ) : (
            <div className="recent-empty"><span className="empty-icon"><Sparkles size={18} /></span><strong>No analyses yet</strong><p>Run your first tweet through the sentiment analyzer.</p><button className="text-action" onClick={() => onNavigate("analyzer")}>Analyze a tweet <ArrowRight size={14} /></button></div>
          )}
        </Panel>
      </div>
      <div className="dashboard-callout">
        <span className="callout-icon"><Sparkles size={17} /></span>
        <div><strong>Start with a passenger voice</strong><p>Try the trained classifier with a tweet, then explore the patterns across the full dataset.</p></div>
        <button type="button" onClick={() => onNavigate("analyzer")}>Open analyzer <ArrowRight size={15} /></button>
      </div>
    </div>
  );
}
