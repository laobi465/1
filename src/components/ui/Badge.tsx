import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Tone = "brand" | "success" | "warning" | "danger" | "info" | "gold" | "neutral";

const toneMap: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700 border border-brand-200",
  success: "bg-success/10 text-success border border-success/20",
  warning: "bg-warning/10 text-warning border border-warning/20",
  danger: "bg-danger/10 text-danger border border-danger/20",
  info: "bg-info/10 text-info border border-info/20",
  gold: "bg-gold-50 text-gold-600 border border-gold-200",
  neutral: "bg-ink-100 text-ink-600 border border-ink-200",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn("badge", toneMap[tone], className)}>{children}</span>;
}

/** 状态徽标映射 */
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { tone: Tone; label: string }> = {
    pending: { tone: "warning", label: "待处理" },
    paid: { tone: "info", label: "已支付" },
    shipped: { tone: "success", label: "已发货" },
    closed: { tone: "neutral", label: "已关闭" },
    refunded: { tone: "danger", label: "已退款" },
    presale_pending: { tone: "gold", label: "预售中" },
    approved: { tone: "success", label: "已通过" },
    rejected: { tone: "danger", label: "已驳回" },
    banned: { tone: "danger", label: "已封禁" },
    active: { tone: "success", label: "正常" },
    on_sale: { tone: "success", label: "在售" },
    off_shelf: { tone: "neutral", label: "已下架" },
    draft: { tone: "neutral", label: "草稿" },
    auto_pending: { tone: "info", label: "自动处理中" },
    manual_pending: { tone: "warning", label: "待审核" },
    published: { tone: "success", label: "已发布" },
    expired: { tone: "neutral", label: "已过期" },
    disabled: { tone: "neutral", label: "已停用" },
  };
  const cfg = map[status] || { tone: "neutral" as Tone, label: status };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
