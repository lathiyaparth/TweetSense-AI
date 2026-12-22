export default function LoadingState({ label = "Loading dataset analytics…" }) {
  return (
    <div className="loading-state" role="status">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  );
}
