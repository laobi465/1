import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface TabItem {
  key: string;
  label: string;
  count?: number;
}

export function Tabs({ items, active, onChange, className }: { items: TabItem[]; active: string; onChange: (key: string) => void; className?: string }) {
  return (
    <div className={cn("flex items-center gap-1 border-b border-ink-200", className)}>
      {items.map((it) => (
        <button
          key={it.key}
          onClick={() => onChange(it.key)}
          className={cn(
            "px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
            active === it.key
              ? "border-brand-500 text-brand-600"
              : "border-transparent text-ink-500 hover:text-ink-800"
          )}
        >
          {it.label}
          {it.count !== undefined && (
            <span className={cn("ml-1.5 text-xs", active === it.key ? "text-brand-500" : "text-ink-400")}>{it.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function FilterBar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex items-center gap-3 flex-wrap py-3", className)}>{children}</div>;
}
