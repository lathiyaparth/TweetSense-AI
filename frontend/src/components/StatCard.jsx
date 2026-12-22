import { ArrowUpRight } from "lucide-react";

export default function StatCard({ label, value, percentage, Icon, tone }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top">
        <span className="stat-icon"><Icon size={18} strokeWidth={1.8} /></span>
        <span className="stat-period"><ArrowUpRight size={13} /> DATASET</span>
      </div>
      <p className="stat-label">{label}</p>
      <div className="stat-bottom">
        <strong>{value == null ? "—" : Number(value).toLocaleString()}</strong>
        <span>{percentage == null ? "—" : `${percentage.toFixed(1)}%`} <small>of total</small></span>
      </div>
    </article>
  );
}
