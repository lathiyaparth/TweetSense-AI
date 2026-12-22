import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SENTIMENT_COLORS } from "../constants.js";

export default function AirlineComparisonChart({ airlines, selected }) {
  const data = airlines.map((item) => ({
    airline: item.airline.replace(" America", "").replace(" Airways", " Air"),
    negative: item.negative,
    neutral: item.neutral,
    positive: item.positive,
  }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -12 }} barGap={5}>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 5" />
        <XAxis dataKey="airline" tick={{ fill: "var(--chart-tick)", fontSize: 10 }} axisLine={false} tickLine={false} tickMargin={10} />
        <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`} />
        <Tooltip
          cursor={{ fill: "var(--hover-fill)" }}
          contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text-primary)" }}
          formatter={(value, name) => [Number(value).toLocaleString(), `${name[0].toUpperCase()}${name.slice(1)}`]}
        />
        <Legend verticalAlign="top" align="right" iconType="circle" iconSize={7} wrapperStyle={{ color: "var(--text-secondary)", fontSize: 11, paddingBottom: 15 }} />
        <Bar dataKey="negative" name="Negative" fill={SENTIMENT_COLORS.negative} radius={[4, 4, 0, 0]} opacity={selected ? 0.6 : 1} isAnimationActive={false} />
        <Bar dataKey="neutral" name="Neutral" fill={SENTIMENT_COLORS.neutral} radius={[4, 4, 0, 0]} opacity={selected ? 0.6 : 1} isAnimationActive={false} />
        <Bar dataKey="positive" name="Positive" fill={SENTIMENT_COLORS.positive} radius={[4, 4, 0, 0]} opacity={selected ? 0.6 : 1} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
