import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function EmptyState({ title = "暂无数据", hint, action, icon }: { title?: string; hint?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-ink-300 mb-3">{icon || <Inbox size={40} strokeWidth={1.2} />}</div>
      <p className="text-sm font-medium text-ink-600">{title}</p>
      {hint && <p className="mt-1 text-xs text-ink-400 max-w-sm">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
