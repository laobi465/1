import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface StatCardProps {
  title: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "brand" | "gold" | "success" | "warning" | "danger";
  trend?: { value: string; up: boolean };
}

const toneBar: Record<NonNullable<StatCardProps["tone"]>, string> = {
  brand: "shadow-bar text-brand-500",
  gold: "shadow-bar text-gold-400",
  success: "shadow-bar text-success",
  warning: "shadow-bar text-warning",
  danger: "shadow-bar text-danger",
};

export function StatCard({ title, value, hint, icon, tone = "brand", trend }: StatCardProps) {
  return (
    <div className={cn("card p-5 relative overflow-hidden", toneBar[tone])}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-ink-500 font-medium">{title}</p>
          <p className="mt-2 font-mono text-2xl text-ink-900 font-semibold tabular">{value}</p>
          {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
          {trend && (
            <p className={cn("mt-2 text-xs font-medium", trend.up ? "text-success" : "text-danger")}>
              {trend.up ? "▲" : "▼"} {trend.value}
            </p>
          )}
        </div>
        {icon && <div className="text-ink-300">{icon}</div>}
      </div>
    </div>
  );
}
