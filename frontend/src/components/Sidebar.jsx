import {
  Activity, BarChart3, ChevronLeft, Command, LayoutDashboard, Plane, Settings2, Sparkles, X,
} from "lucide-react";

const navigation = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "analyzer", label: "Sentiment Analyzer", Icon: Sparkles },
  { id: "analytics", label: "Analytics", Icon: BarChart3 },
  { id: "airlines", label: "Airline Insights", Icon: Plane },
  { id: "history", label: "Tweet History", Icon: Activity },
];

export default function Sidebar({ activePage, onNavigate, open, onClose, health }) {
  return (
    <>
      {open && <button className="mobile-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark"><Command size={19} strokeWidth={2.2} /></span>
          <span className="brand-copy"><strong>TweetSense</strong><small>AI INTELLIGENCE</small></span>
          <button className="mobile-close" onClick={onClose} aria-label="Close navigation"><X size={19} /></button>
        </div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">A</span>
          <span><strong>Airline Research</strong><small>Personal workspace</small></span>
          <ChevronLeft size={15} className="workspace-chevron" />
        </div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { onNavigate(id); onClose(); }}
              className={`nav-link ${activePage === id ? "nav-link-active" : ""}`}
              aria-current={activePage === id ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {id === "history" && <span className="nav-pill">LOCAL</span>}
            </button>
          ))}
        </nav>
        <p className="nav-caption nav-caption-lower">PREFERENCES</p>
        <button
          type="button"
          onClick={() => { onNavigate("settings"); onClose(); }}
          className={`nav-link ${activePage === "settings" ? "nav-link-active" : ""}`}
          aria-current={activePage === "settings" ? "page" : undefined}
        >
          <Settings2 size={17} strokeWidth={1.8} /><span>Settings</span>
        </button>
        <div className="sidebar-bottom">
          <div className="model-status">
            <span className={`status-pulse ${health?.model_available ? "pulse-online" : ""}`} />
            <span><strong>{health?.model_available ? "Model online" : "Connecting to model"}</strong><small>LinearSVC · TF-IDF</small></span>
            <span className="status-version">v1</span>
          </div>
          <div className="sidebar-user">
            <span className="user-avatar">TS</span>
            <span><strong>Research team</strong><small>Free workspace</small></span>
            <button type="button" className="user-menu" aria-label="Workspace profile"><span>···</span></button>
          </div>
        </div>
      </aside>
    </>
  );
}
