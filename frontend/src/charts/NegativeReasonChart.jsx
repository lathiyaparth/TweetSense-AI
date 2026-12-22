import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function NegativeReasonChart({ reasons, limit = 8 }) {
  const data = reasons.slice(0, limit).map((item) => ({
    reason: item.reason,
    shortReason: item.reason.length > 24 ? `${item.reason.slice(0, 22)}…` : item.reason,
    count: item.count,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 15, bottom: 0, left: 8 }} barSize={17}>
        <CartesianGrid stroke="var(--chart-grid)" horizontal={false} strokeDasharray="3 5" />
        <XAxis type="number" tick={{ fill: "var(--chart-tick)", fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="shortReason" tick={{ fill: "var(--chart-tick)", fontSize: 10 }} axisLine={false} tickLine={false} width={142} />
        <Tooltip
          cursor={{ fill: "var(--hover-fill)" }}
          contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text-primary)" }}
          formatter={(value) => [Number(value).toLocaleString(), "Negative tweets"]}
          labelFormatter={(label, payload) => payload?.[0]?.payload?.reason || label}
        />
        <Bar dataKey="count" fill="url(#reasonGradient)" radius={[0, 6, 6, 0]} isAnimationActive={false} />
        <defs>
          <linearGradient id="reasonGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f15d7c" />
            <stop offset="100%" stopColor="#ff9a85" />
          </linearGradient>
        </defs>
      </BarChart>
    </ResponsiveContainer>
  );
}
