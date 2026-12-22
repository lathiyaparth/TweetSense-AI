import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SENTIMENT_COLORS } from "../constants.js";

export default function SentimentBarChart({ stats, values, horizontal = false }) {
  const counts = values || {
    negative: stats?.negative_tweets || 0,
    neutral: stats?.neutral_tweets || 0,
    positive: stats?.positive_tweets || 0,
  };
  const data = [
    { sentiment: "Negative", count: counts.negative || 0, key: "negative" },
    { sentiment: "Neutral", count: counts.neutral || 0, key: "neutral" },
    { sentiment: "Positive", count: counts.positive || 0, key: "positive" },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 12, bottom: 0, left: horizontal ? 14 : 0 }}>
        <CartesianGrid stroke="var(--chart-grid)" vertical={!horizontal} horizontal={horizontal} strokeDasharray="3 5" />
        {horizontal ? (
          <>
            <XAxis type="number" tick={{ fill: "var(--chart-tick)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="sentiment" tick={{ fill: "var(--chart-tick)", fontSize: 11 }} axisLine={false} tickLine={false} width={72} />
          </>
        ) : (
          <>
            <XAxis dataKey="sentiment" tick={{ fill: "var(--chart-tick)", fontSize: 11 }} axisLine={false} tickLine={false} tickMargin={12} />
            <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value) => Number(value).toLocaleString()} width={48} />
          </>
        )}
        <Tooltip
          cursor={{ fill: "var(--hover-fill)" }}
          contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text-primary)" }}
          formatter={(value) => [Number(value).toLocaleString(), "Tweets"]}
        />
        <Bar dataKey="count" radius={horizontal ? [0, 7, 7, 0] : [7, 7, 0, 0]} maxBarSize={horizontal ? 26 : 48} isAnimationActive={false}>
          {data.map((item) => <Cell key={item.key} fill={SENTIMENT_COLORS[item.key]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
