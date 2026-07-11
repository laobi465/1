import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, TrendingUp, Receipt } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { financeService } from "../../services/finance";
import type { IncomeRecord } from "../../types";
import { money, fmtDate } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { Badge } from "../../components/ui/Badge";
import { StatCard } from "../../components/ui/StatCard";

const typeMap: Record<string, { tone: "success" | "danger" | "info"; label: string }> = {
  sale: { tone: "success", label: "销售收入" },
  refund: { tone: "danger", label: "退款" },
  withdraw: { tone: "info", label: "提现" },
};

export function MerchantIncome() {
  const { merchant } = useAuthStore();
  const [rows, setRows] = useState<IncomeRecord[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [summary, setSummary] = useState({ income: 0, fee: 0 });

  const fetch = useCallback(() => {
    if (!merchant) return;
    const res = financeService.incomeList(merchant.id, page, 10);
    setRows(res.rows);
    setTotal(res.total);
    setPages(res.pages);
    const all = financeService.incomeList(merchant.id, 1, 9999).rows;
    setSummary({
      income: +all.filter((r) => r.type === "sale").reduce((s, r) => s + r.amount, 0).toFixed(2),
      fee: +all.reduce((s, r) => s + r.fee, 0).toFixed(2),
    });
  }, [merchant?.id, page]);

  useEffect(() => { fetch(); }, [fetch]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const columns: Column<IncomeRecord>[] = [
    { key: "orderId", title: "订单号", render: (r) => <code className="text-xs text-ink-500 font-mono">{r.orderId.slice(0, 16)}</code> },
    { key: "type", title: "类型", render: (r) => {
      const t = typeMap[r.type] || { tone: "neutral" as const, label: r.type };
      return <Badge tone={t.tone}>{t.label}</Badge>;
    } },
    { key: "amount", title: "金额", align: "right", render: (r) => (
      <span className={`font-mono tabular ${r.amount < 0 ? "text-danger" : "text-ink-900"}`}>{money(r.amount)}</span>
    ) },
    { key: "fee", title: "手续费", align: "right", render: (r) => <span className="font-mono tabular text-ink-500">{money(r.fee)}</span> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-ink-500 text-xs">{fmtDate(r.createdAt)}</span> },
  ];

  return (
    <div>
      <PageHeader title="收入明细" subtitle="全部收入与支出流水记录" breadcrumb={<Link to="/merchant/finance" className="link">钱包余额</Link>} />

      <div className="grid grid-cols-2 gap-4 mb-5">
        <StatCard title="总销售收入" value={money(summary.income)} hint="销售收入累计" icon={<TrendingUp size={20} />} tone="success" />
        <StatCard title="总手续费" value={money(summary.fee)} hint="平台抽成累计" icon={<Receipt size={20} />} tone="warning" />
      </div>

      <DataTable columns={columns} rows={rows} empty="暂无收入记录" />

      <Pagination page={page} pages={pages} total={total} pageSize={10} onChange={setPage} />
    </div>
  );
}
