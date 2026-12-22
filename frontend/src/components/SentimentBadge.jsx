import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

const details = {
  negative: { label: "Negative", Icon: ArrowDownRight },
  neutral: { label: "Neutral", Icon: Minus },
  positive: { label: "Positive", Icon: ArrowUpRight },
};

export default function SentimentBadge({ sentiment, compact = false }) {
  const item = details[sentiment] || details.neutral;
  const { Icon } = item;
  return (
    <span className={`sentiment-badge sentiment-${sentiment || "neutral"} ${compact ? "sentiment-compact" : ""}`}>
      <Icon size={compact ? 12 : 14} strokeWidth={2.2} />
      {item.label}
    </span>
  );
}
