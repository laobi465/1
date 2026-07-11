import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface Column<T> {
  key: string;
  title: string;
  width?: string;
  render?: (row: T) => ReactNode;
  align?: "left" | "right" | "center";
}

export function DataTable<T extends { id: string }>({ columns, rows, empty = "暂无数据", onRowClick }: { columns: Column<T>[]; rows: T[]; empty?: string; onRowClick?: (row: T) => void }) {
  if (rows.length === 0) {
    return (
      <div className="card">
        <div className="py-16 text-center text-sm text-ink-400">{empty}</div>
      </div>
    );
  }
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="table-base">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} style={{ width: c.width }} className={c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : ""}>
                  {c.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} onClick={() => onRowClick?.(row)} className={cn(onRowClick && "cursor-pointer")}>
                {columns.map((c) => (
                  <td key={c.key} className={c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : ""}>
                    {c.render ? c.render(row) : (row as Record<string, unknown>)[c.key] as ReactNode}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
