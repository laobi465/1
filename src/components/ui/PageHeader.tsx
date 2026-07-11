import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, actions, breadcrumb }: { title: string; subtitle?: string; actions?: ReactNode; breadcrumb?: ReactNode }) {
  return (
    <div className="mb-5">
      {breadcrumb && <div className="mb-2 text-xs text-ink-400">{breadcrumb}</div>}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-serif text-xl font-semibold text-ink-900">{title}</h1>
          {subtitle && <p className="mt-1 text-xs text-ink-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
