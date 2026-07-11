import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

export function Pagination({ page, pages, total, pageSize, onChange }: { page: number; pages: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btns: (number | "...")[] = [];
  const range = 2;
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || (i >= page - range && i <= page + range)) btns.push(i);
    else if (btns[btns.length - 1] !== "...") btns.push("...");
  }
  return (
    <div className="flex items-center justify-between flex-wrap gap-3 py-3">
      <p className="text-xs text-ink-500">
        共 <span className="font-mono text-ink-700">{total}</span> 条,显示 {from}-{to}
      </p>
      <div className="flex items-center gap-1">
        <button
          className="btn-ghost btn-sm rounded disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={14} /> 上一页
        </button>
        {btns.map((b, i) =>
          b === "..." ? (
            <span key={i} className="px-2 text-ink-400 text-xs">...</span>
          ) : (
            <button
              key={i}
              onClick={() => onChange(b)}
              className={cn(
                "min-w-[32px] h-8 rounded text-xs font-medium transition-colors",
                b === page ? "bg-brand-500 text-white" : "text-ink-600 hover:bg-ink-100"
              )}
            >
              {b}
            </button>
          )
        )}
        <button
          className="btn-ghost btn-sm rounded disabled:opacity-40"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          下一页 <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
