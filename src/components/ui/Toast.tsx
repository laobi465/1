import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { cn } from "../../lib/utils";

const cfg = {
  success: { icon: CheckCircle2, color: "text-success", border: "border-success/30" },
  error: { icon: XCircle, color: "text-danger", border: "border-danger/30" },
  info: { icon: Info, color: "text-info", border: "border-info/30" },
  warning: { icon: AlertTriangle, color: "text-warning", border: "border-warning/30" },
};

export function ToastContainer() {
  const { toasts, dismiss } = useUIStore();
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
      {toasts.map((t) => {
        const c = cfg[t.type];
        const Icon = c.icon;
        return (
          <div key={t.id} className={cn("card flex items-start gap-2.5 px-4 py-3 animate-slide-up", c.border)}>
            <Icon size={18} className={cn("mt-0.5 shrink-0", c.color)} />
            <p className="flex-1 text-sm text-ink-700">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="text-ink-300 hover:text-ink-600">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/** 便捷 hook */
export function useToast() {
  const toast = useUIStore((s) => s.toast);
  return {
    success: (m: string) => toast("success", m),
    error: (m: string) => toast("error", m),
    info: (m: string) => toast("info", m),
    warning: (m: string) => toast("warning", m),
  };
}
