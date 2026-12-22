import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SENTIMENT_COLORS } from "../constants.js";

export default function TimelineChart({ timeline }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={timeline} margin={{ top: 12, right: 8, bottom: 0, left: -14 }}>
        <defs>
          {Object.entries(SENTIMENT_COLORS).map(([name, color]) => (
            <linearGradient id={`timeline-${name}`} key={name} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.24} />
              <stop offset="96%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 5" />
        <XAxis dataKey="date" tick={{ fill: "var(--chart-tick)", fontSize: 10 }} axisLine={false} tickLine={false} tickMargin={10} tickFormatter={(value) => value.slice(5)} />
        <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text-primary)" }}
          labelFormatter={(value) => new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          formatter={(value, name) => [Number(value).toLocaleString(), `${name[0].toUpperCase()}${name.slice(1)}`]}
        />
        <Area type="monotone" dataKey="negative" stroke={SENTIMENT_COLORS.negative} fill={`url(#timeline-negative)`} strokeWidth={2} isAnimationActive={false} />
        <Area type="monotone" dataKey="neutral" stroke={SENTIMENT_COLORS.neutral} fill={`url(#timeline-neutral)`} strokeWidth={2} isAnimationActive={false} />
        <Area type="monotone" dataKey="positive" stroke={SENTIMENT_COLORS.positive} fill={`url(#timeline-positive)`} strokeWidth={2} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
