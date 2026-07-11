import { cn } from "../../lib/utils";

interface BarChartProps {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  valueFormatter?: (v: number) => string;
}

/** 简易柱状图(纯 CSS,企业级克制) */
export function BarChart({ data, height = 200, color = "#1E5AA8", valueFormatter }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end justify-between gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group">
          <div className="text-[10px] text-ink-500 mb-1 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
            {valueFormatter ? valueFormatter(d.value) : d.value}
          </div>
          <div
            className="w-full max-w-[40px] rounded-t transition-all duration-300 hover:opacity-80"
            style={{ height: `${(d.value / max) * (height - 30)}px`, backgroundColor: color, minHeight: d.value > 0 ? 2 : 0 }}
          />
          <div className="text-[10px] text-ink-400 mt-1.5 truncate w-full text-center">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

interface LineChartProps {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
}

/** 简易折线图(SVG) */
export function LineChart({ data, height = 200, color = "#1E5AA8" }: LineChartProps) {
  if (data.length === 0) return <div style={{ height }} className="flex items-center justify-center text-xs text-ink-400">暂无数据</div>;
  const w = 600;
  const h = height;
  const pad = 30;
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = (w - pad * 2) / Math.max(1, data.length - 1);
  const points = data.map((d, i) => {
    const x = pad + i * step;
    const y = h - pad - (d.value / max) * (h - pad * 2);
    return { x, y, ...d };
  });
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const area = `${path} L ${points[points.length - 1].x} ${h - pad} L ${points[0].x} ${h - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1={pad} y1={pad + t * (h - pad * 2)} x2={w - pad} y2={pad + t * (h - pad * 2)} stroke="#EEF2F7" strokeWidth="1" />
      ))}
      <path d={area} fill="url(#lineGrad)" />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill="white" stroke={color} strokeWidth="2" />
          <text x={p.x} y={h - 8} textAnchor="middle" className="fill-ink-400" style={{ fontSize: 10 }}>{p.label}</text>
        </g>
      ))}
    </svg>
  );
}

interface ProgressProps {
  value: number; // 0-100
  color?: string;
  label?: string;
}

export function Progress({ value, color = "#1E5AA8", label }: ProgressProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-ink-100 rounded overflow-hidden">
        <div className={cn("h-full rounded transition-all")} style={{ width: `${Math.min(100, value)}%`, backgroundColor: color }} />
      </div>
      {label && <span className="text-xs text-ink-500 font-mono w-12 text-right">{label}</span>}
    </div>
  );
}
