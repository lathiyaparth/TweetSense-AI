import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SENTIMENT_COLORS } from "../constants.js";

const labels = ["negative", "neutral", "positive"];

export default function SentimentDonut({ stats, values, total, compact = false }) {
  const counts = values || {
    negative: stats?.negative_tweets || 0,
    neutral: stats?.neutral_tweets || 0,
    positive: stats?.positive_tweets || 0,
  };
  const sum = total ?? Object.values(counts).reduce((current, value) => current + Number(value || 0), 0);
  const chartData = labels.map((name) => ({ name, value: Number(counts[name] || 0) }));

  return (
    <div className={`donut-layout ${compact ? "donut-compact" : ""}`}>
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" innerRadius="72%" outerRadius="92%" paddingAngle={4} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
              {chartData.map((item) => <Cell key={item.name} fill={SENTIMENT_COLORS[item.name]} />)}
            </Pie>
            <Tooltip
              contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text-primary)" }}
              formatter={(value, name) => [Number(value).toLocaleString(), `${name[0].toUpperCase()}${name.slice(1)} tweets`]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{sum.toLocaleString()}</strong>
          <span>{compact ? "TWEETS" : "TOTAL TWEETS"}</span>
        </div>
      </div>
      <div className="donut-legend">
        {labels.map((label) => {
          const value = Number(counts[label] || 0);
          const percentage = sum ? (value / sum) * 100 : 0;
          return (
            <div className="legend-row" key={label}>
              <span className="legend-name"><i style={{ background: SENTIMENT_COLORS[label] }} />{label}</span>
              <span className="legend-count">{value.toLocaleString()}</span>
              <span className="legend-percent">{percentage.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
