import type { ReactNode } from "react";
import { Search, X } from "lucide-react";

export function SearchInput({ value, onChange, placeholder = "搜索...", className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={`relative ${className || ""}`}>
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
      <input
        className="input pl-9 pr-8"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
      />
      {value && (
        <button onClick={() => onChange("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function Field({ label, required, children, hint, className }: { label: string; required?: boolean; children: ReactNode; hint?: string; className?: string }) {
  return (
    <div className={className}>
      <label className="label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export function Select({ value, onChange, options, className }: { value: string | number; onChange: (v: string) => void; options: { label: string; value: string | number }[]; className?: string }) {
  return (
    <select className={`input ${className || ""}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
