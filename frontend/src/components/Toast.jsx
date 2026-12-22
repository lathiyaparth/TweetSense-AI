import { CheckCircle2, CircleAlert, X } from "lucide-react";

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const Icon = toast.type === "error" ? CircleAlert : CheckCircle2;
  return (
    <div className={`toast toast-${toast.type || "success"}`} role="status">
      <Icon size={18} />
      <span>{toast.message}</span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss notification"><X size={15} /></button>
    </div>
  );
}
