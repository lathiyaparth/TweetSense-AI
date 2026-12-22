import { CalendarDays, Menu, Moon, Search, Sun } from "lucide-react";
import { useState } from "react";

const pageTitles = {
  dashboard: ["Your airline sentiment, at a glance.", "A live read on 14,640 passenger voices."],
  analyzer: ["Understand the tone behind a tweet.", "Classify a passenger message with your trained model."],
  analytics: ["The signals behind every sentiment.", "Explore the dataset from every angle."],
  airlines: ["Compare the passenger experience.", "Sentiment patterns across six major airlines."],
  history: ["Your recent analyses.", "A private history stored on this device."],
  settings: ["Make TweetSense yours.", "Manage your workspace preferences."],
};

export default function DashboardHeader({ activePage, theme, onToggleTheme, onSearch, onOpenMenu }) {
  const [search, setSearch] = useState("");
  const [greeting] = useState(() => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  });
  const [title, subtitle] = pageTitles[activePage] || pageTitles.dashboard;
  const date = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const submitSearch = (event) => {
    event.preventDefault();
    onSearch(search.trim());
  };

  return (
    <header className="top-header">
      <div className="header-welcome">
        <button className="mobile-menu" onClick={onOpenMenu} aria-label="Open navigation"><Menu size={21} /></button>
        <div>
          <p className="header-greeting">{greeting}, <span>analyst</span></p>
          <h1>{title}</h1>
          <p className="header-subtitle">{subtitle}</p>
        </div>
      </div>
      <div className="header-tools">
        <span className="header-date"><CalendarDays size={14} />{date}</span>
        <form className="search-box" onSubmit={submitSearch} role="search">
          <Search size={16} />
          <input aria-label="Search tweet history" placeholder="Search anything..." value={search} onChange={(event) => setSearch(event.target.value)} />
          <kbd>⌘ K</kbd>
        </form>
        <button className="theme-toggle" onClick={onToggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button className="header-avatar" aria-label="Open profile">TS</button>
      </div>
    </header>
  );
}
