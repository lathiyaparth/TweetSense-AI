import { useEffect, useMemo, useState } from "react";
import DashboardHeader from "./components/DashboardHeader.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Toast from "./components/Toast.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Analyzer from "./pages/Analyzer.jsx";
import Analytics from "./pages/Analytics.jsx";
import AirlineInsights from "./pages/AirlineInsights.jsx";
import TweetHistory from "./pages/TweetHistory.jsx";
import Settings from "./pages/Settings.jsx";
import useAnalyticsData from "./hooks/useAnalyticsData.js";

const HISTORY_KEY = "tweetsense-ai-history";

function readHistory() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => window.localStorage.getItem("tweetsense-theme") || "dark");
  const [history, setHistory] = useState(readHistory);
  const [historySearch, setHistorySearch] = useState("");
  const [toast, setToast] = useState(null);
  const analytics = useAnalyticsData();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("tweetsense-theme", theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"));

  const handleSearch = (query) => {
    if (!query) return;
    setHistorySearch(query);
    setActivePage("history");
  };

  const handleAnalyzed = (prediction) => {
    setHistory((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text: prediction.text,
        sentiment: prediction.sentiment,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ].slice(0, 100));
  };

  const clearHistory = () => setHistory([]);
  const showToast = (nextToast) => setToast({ id: Date.now(), ...nextToast });

  const page = useMemo(() => {
    switch (activePage) {
      case "analyzer":
        return <Analyzer onAnalyzed={handleAnalyzed} onToast={showToast} />;
      case "analytics":
        return <Analytics analytics={analytics} onNavigate={setActivePage} />;
      case "airlines":
        return <AirlineInsights analytics={analytics} />;
      case "history":
        return <TweetHistory history={history} initialSearch={historySearch} onClearHistory={clearHistory} onToast={showToast} />;
      case "settings":
        return (
          <Settings
            theme={theme}
            onToggleTheme={toggleTheme}
            health={analytics.health}
            onClearHistory={clearHistory}
            historyCount={history.length}
            onRefresh={analytics.refresh}
            onToast={showToast}
          />
        );
      default:
        return <Dashboard analytics={analytics} history={history} onNavigate={setActivePage} />;
    }
  }, [activePage, analytics, history, historySearch, theme]);

  return (
    <div className="app-frame">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        health={analytics.health}
      />
      <main className="main-shell">
        <DashboardHeader
          activePage={activePage}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSearch={handleSearch}
          onOpenMenu={() => setSidebarOpen(true)}
        />
        <div className="page-content">{page}</div>
      </main>
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
