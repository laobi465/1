import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { financeService } from "../../services/finance";
import type { WithdrawRecord, WithdrawStatus } from "../../types";
import { money, fmtDate } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { FilterBar } from "../../components/ui/Tabs";
import { Select } from "../../components/ui/Form";
import { StatusBadge } from "../../components/ui/Badge";

const STATUS_OPTIONS = [
  { label: "全部状态", value: "all" },
  { label: "自动处理中", value: "auto_pending" },
  { label: "待审核", value: "manual_pending" },
  { label: "已到账", value: "paid" },
  { label: "已驳回", value: "rejected" },
];

const channelLabel: Record<string, string> = { alipay: "支付宝", wechat: "微信", bank: "银行卡" };

export function MerchantWithdrawRecords() {
  const { merchant } = useAuthStore();
  const [status, setStatus] = useState<WithdrawStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<WithdrawRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetch = useCallback(() => {
    if (!merchant) return;
    const res = financeService.withdrawList(merchant.id, status, page, 10);
    setRows(res.rows);
    setTotal(res.total);
    setPages(res.pages);
  }, [merchant?.id, status, page]);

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

  const columns: Column<WithdrawRecord>[] = [
    { key: "id", title: "提现单号", render: (r) => <code className="text-xs text-ink-500 font-mono">{r.id.slice(0, 16)}</code> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono text-ink-900 tabular">{money(r.amount)}</span> },
    { key: "channel", title: "方式", render: (r) => <span className="text-ink-600">{channelLabel[r.channel] || r.channel}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "申请时间", render: (r) => <span className="text-ink-500 text-xs">{fmtDate(r.createdAt)}</span> },
    { key: "paidAt", title: "到账时间", render: (r) => <span className="text-ink-500 text-xs">{r.paidAt ? fmtDate(r.paidAt) : "—"}</span> },
    { key: "voucher", title: "凭证", render: (r) => r.voucher ? <code className="text-xs text-ink-500 font-mono">{r.voucher.slice(0, 14)}</code> : <span className="text-ink-400">—</span> },
  ];

  return (
    <div>
      <PageHeader
        title="提现记录"
        subtitle="查看提现申请与到账状态"
        breadcrumb={<Link to="/merchant/finance" className="link">钱包余额</Link>}
      />

      <FilterBar>
        <Select
          value={status}
          onChange={(v) => { setStatus(v as WithdrawStatus | "all"); setPage(1); }}
          options={STATUS_OPTIONS}
          className="w-40"
        />
      </FilterBar>

      <DataTable columns={columns} rows={rows} empty="暂无提现记录" />

      <Pagination page={page} pages={pages} total={total} pageSize={10} onChange={setPage} />
    </div>
  );
}
