import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, Banknote, Receipt, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { financeService } from "../../services/finance";
import type { IncomeRecord, Wallet as WalletType } from "../../types";
import { money, fmtDate } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { Badge } from "../../components/ui/Badge";

export function MerchantFinance() {
  const { merchant } = useAuthStore();
  const [wallet, setWallet] = useState<WalletType>({ merchantId: "", available: 0, frozen: 0, pending: 0, total: 0 });
  const [recent, setRecent] = useState<IncomeRecord[]>([]);

  useEffect(() => {
    if (!merchant) return;
    setWallet(financeService.wallet(merchant.id));
    setRecent(financeService.incomeList(merchant.id, 1, 5).rows);
  }, [merchant?.id]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const typeMap: Record<string, { tone: "success" | "danger" | "info"; label: string }> = {
    sale: { tone: "success", label: "销售收入" },
    refund: { tone: "danger", label: "退款" },
    withdraw: { tone: "info", label: "提现" },
  };

  return (
    <div>
      <PageHeader title="钱包余额" subtitle="资金概览与快捷操作" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="可用余额" value={money(wallet.available)} hint="可申请提现" icon={<Wallet size={20} />} tone="success" />
        <StatCard title="冻结余额" value={money(wallet.frozen)} hint="提现处理中" icon={<Banknote size={20} />} tone="warning" />
        <StatCard title="待结算" value={money(wallet.pending)} hint="待确认收入" icon={<Receipt size={20} />} tone="brand" />
        <StatCard title="累计收入" value={money(wallet.total)} hint="历史总收入" icon={<TrendingUp size={20} />} tone="gold" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-5">
        <div className="card p-5 lg:col-span-1">
          <h3 className="section-title text-base mb-4">快捷操作</h3>
          <div className="space-y-2">
            <Link to="/merchant/finance/withdraw" className="flex items-center justify-between p-3 rounded border border-ink-200 hover:border-brand-300 hover:bg-brand-50/40 transition-colors">
              <span className="text-sm text-ink-700 flex items-center gap-2"><Banknote size={16} className="text-brand-500" /> 申请提现</span>
              <ArrowRight size={14} className="text-ink-400" />
            </Link>
            <Link to="/merchant/finance/income" className="flex items-center justify-between p-3 rounded border border-ink-200 hover:border-brand-300 hover:bg-brand-50/40 transition-colors">
              <span className="text-sm text-ink-700 flex items-center gap-2"><Receipt size={16} className="text-brand-500" /> 收入明细</span>
              <ArrowRight size={14} className="text-ink-400" />
            </Link>
            <Link to="/merchant/finance/withdraw/records" className="flex items-center justify-between p-3 rounded border border-ink-200 hover:border-brand-300 hover:bg-brand-50/40 transition-colors">
              <span className="text-sm text-ink-700 flex items-center gap-2"><Wallet size={16} className="text-brand-500" /> 提现记录</span>
              <ArrowRight size={14} className="text-ink-400" />
            </Link>
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-base">最近收入记录</h3>
            <Link to="/merchant/finance/income" className="link text-xs">查看全部</Link>
          </div>
          {recent.length === 0 ? (
            <div className="py-10 text-center text-sm text-ink-400">暂无收入记录</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead><tr><th>订单号</th><th>类型</th><th className="text-right">金额</th><th className="text-right">时间</th></tr></thead>
                <tbody>
                  {recent.map((r) => {
                    const t = typeMap[r.type] || { tone: "neutral" as const, label: r.type };
                    return (
                      <tr key={r.id}>
                        <td><code className="text-xs text-ink-500 font-mono">{r.orderId.slice(0, 12)}</code></td>
                        <td><Badge tone={t.tone}>{t.label}</Badge></td>
                        <td className="text-right font-mono tabular text-ink-900">{money(r.amount)}</td>
                        <td className="text-right text-xs text-ink-500">{fmtDate(r.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
