import { AlertCircle, RefreshCw } from "lucide-react";

export default function ConnectionNotice({ message, onRetry }) {
  return (
    <div className="connection-notice" role="alert">
      <AlertCircle size={18} />
      <span>{message}</span>
      {onRetry && <button type="button" onClick={onRetry}><RefreshCw size={14} /> Retry</button>}
    </div>
  );
}
