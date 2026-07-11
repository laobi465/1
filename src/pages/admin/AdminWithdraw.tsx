import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, RefreshCw, Wallet, Layers, Settings2, Save } from "lucide-react";
import { financeService } from "../../services/finance";
import { merchantService } from "../../services/merchant";
import { adminService } from "../../services/admin";
import type { WithdrawRecord, WithdrawStatus } from "../../types";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { Tabs } from "../../components/ui/Tabs";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Field } from "../../components/ui/Form";
import { StatCard } from "../../components/ui/StatCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import { money, num, fmtDate, maskSecret, fromNow } from "../../lib/format";
import { uid } from "../../lib/utils";

type TabKey = "all" | "manual_pending" | "paid" | "rejected";

export function AdminWithdraw() {
  const toast = useToast();
  const [tab, setTab] = useState<TabKey>("manual_pending");
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const refresh = () => { setTick((t) => t + 1); setPage(1); };

  const merchants = useMemo(() => merchantService.all(), []);
  const mName = (id: string) => merchants.find((m) => m.id === id)?.name || id.slice(0, 8);

  const statusFilter: WithdrawStatus | "all" = tab === "all" ? "all" : tab;
  const paged = useMemo(() => financeService.withdrawList(undefined, statusFilter, page, 10), [tab, page, tick]);
  const pendingCount = useMemo(() => financeService.pendingCount(), [tick]);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [payTarget, setPayTarget] = useState<WithdrawRecord | null>(null);
  const [rejectTarget, setRejectTarget] = useState<WithdrawRecord | null>(null);
  const [voucher, setVoucher] = useState("");
  const [reason, setReason] = useState("");

  const [showAutoCfg, setShowAutoCfg] = useState(false);
  const cfg = adminService.config();
  const [autoLimit, setAutoLimit] = useState(String(cfg.autoWithdrawLimit ?? 500));

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const toggleAll = (rows: WithdrawRecord[]) => {
    setSelected((s) => {
      if (rows.every((r) => s.has(r.id))) return new Set();
      return new Set(rows.map((r) => r.id));
    });
  };

  const doPay = async () => {
    if (!payTarget) return;
    if (!voucher.trim()) { toast.warning("请填写打款凭证"); return; }
    await financeService.completeWithdraw(payTarget.id, voucher);
    adminService.log("通过提现打款", payTarget.id, `商户 ${mName(payTarget.merchantId)} 金额 ${money(payTarget.amount)} 凭证 ${voucher}`);
    toast.success("已打款");
    setPayTarget(null); setVoucher(""); refresh();
  };

  const doReject = async () => {
    if (!rejectTarget) return;
    if (!reason.trim()) { toast.warning("请填写驳回原因"); return; }
    await financeService.rejectWithdraw(rejectTarget.id, reason);
    adminService.log("驳回提现", rejectTarget.id, `商户 ${mName(rejectTarget.merchantId)} 金额 ${money(rejectTarget.amount)} 原因 ${reason}`);
    toast.success("已驳回,余额已退回商户");
    setRejectTarget(null); setReason(""); refresh();
  };

  const doBatch = async () => {
    if (selected.size === 0) { toast.warning("请先选择待打款记录"); return; }
    await financeService.batchWithdraw(Array.from(selected));
    adminService.log("批量打款", "batch", `${selected.size} 笔提现`);
    toast.success(`已批量打款 ${selected.size} 笔`);
    setSelected(new Set()); refresh();
  };

  const columns: Column<WithdrawRecord>[] = [
    ...(tab === "manual_pending" ? [{
      key: "checkbox", title: "", width: "40px",
      render: (r: WithdrawRecord) => (
        <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleSelect(r.id)} className="rounded" />
      ),
    }] : []),
    { key: "id", title: "提现单号", render: (r) => <span className="font-mono text-xs">{r.id.slice(-10)}</span> },
    { key: "merchantId", title: "商户", render: (r) => <span className="text-xs">{mName(r.merchantId)}</span> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular font-semibold">{money(r.amount)}</span> },
    { key: "channel", title: "方式", render: (r) => <Badge tone="info">{r.channel === "alipay" ? "支付宝" : r.channel === "wechat" ? "微信" : "银行"}</Badge> },
    { key: "account", title: "收款账户", render: (r) => <span className="font-mono text-xs">{maskSecret(r.account)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "申请时间", render: (r) => <span className="text-xs text-ink-500" title={fmtDate(r.createdAt)}>{fromNow(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: (r) => (
      <div className="flex gap-1">
        {r.status === "manual_pending" ? (
          <>
            <button className="btn-primary btn-sm" onClick={() => { setPayTarget(r); setVoucher("WD-" + uid().slice(-8).toUpperCase()); }}><CheckCircle2 size={13} /> 通过打款</button>
            <button className="btn-danger btn-sm" onClick={() => { setRejectTarget(r); setReason(""); }}><XCircle size={13} /> 驳回</button>
          </>
        ) : r.voucher ? (
          <span className="font-mono text-xs text-ink-400">凭证:{r.voucher}</span>
        ) : (
          <span className="text-xs text-ink-400">-</span>
        )}
      </div>
    ) },
  ];

  const headerCheckbox = tab === "manual_pending" && paged.rows.length > 0 ? (
    <input type="checkbox" checked={paged.rows.length > 0 && paged.rows.every((r) => selected.has(r.id))} onChange={() => toggleAll(paged.rows)} className="rounded" />
  ) : null;

  return (
    <div>
      <PageHeader
        title="提现管理"
        subtitle="管理控制台 · 财务管理"
        actions={
          <>
            <button className="btn-secondary btn-sm" onClick={() => setShowAutoCfg(true)}><Settings2 size={14} /> 自动提现配置</button>
            <button className="btn-ghost btn-sm" onClick={refresh}><RefreshCw size={14} /> 刷新</button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <StatCard title="待审核提现" value={num(pendingCount)} hint="需人工打款" icon={<Wallet size={20} />} tone="warning" />
        <StatCard title="当前筛选总数" value={num(paged.total)} hint="符合筛选条件" icon={<Layers size={20} />} tone="brand" />
        <StatCard title="免审额度" value={money(cfg.autoWithdrawLimit || 500)} hint="单笔自动打款上限" icon={<Settings2 size={20} />} tone="gold" />
      </div>

      {tab === "manual_pending" && selected.size > 0 && (
        <div className="card p-3 mb-3 flex items-center justify-between">
          <p className="text-sm text-ink-600">已选择 <span className="font-mono font-semibold text-brand-600">{selected.size}</span> 笔提现</p>
          <div className="flex gap-2">
            <button className="btn-ghost btn-sm" onClick={() => setSelected(new Set())}>取消选择</button>
            <button className="btn-primary btn-sm" onClick={doBatch}><CheckCircle2 size={13} /> 批量打款</button>
          </div>
        </div>
      )}

      <Tabs
        items={[
          { key: "manual_pending", label: "待审核", count: pendingCount },
          { key: "all", label: "全部" },
          { key: "paid", label: "已打款" },
          { key: "rejected", label: "已驳回" },
        ]}
        active={tab}
        onChange={(k) => { setTab(k as TabKey); setPage(1); setSelected(new Set()); }}
        className="mb-4"
      />

      {paged.rows.length === 0 ? (
        <div className="card"><EmptyState title="暂无提现记录" hint="商户发起的提现将显示于此" icon={<Wallet size={40} strokeWidth={1.2} />} /></div>
      ) : (
        <>
          <DataTable
            columns={headerCheckbox ? [{ key: "_cb", title: "", width: "40px", render: (r) => <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleSelect(r.id)} className="rounded" /> }, ...columns.slice(1)] : columns}
            rows={paged.rows}
          />
          <Pagination page={paged.page} pages={paged.pages} total={paged.total} pageSize={paged.pageSize} onChange={setPage} />
        </>
      )}

      {/* 打款弹窗 */}
      <Modal open={!!payTarget} onClose={() => { setPayTarget(null); setVoucher(""); }} title="确认打款" footer={
        <>
          <button className="btn-secondary" onClick={() => { setPayTarget(null); setVoucher(""); }}>取消</button>
          <button className="btn-primary" onClick={doPay}><CheckCircle2 size={14} /> 确认打款</button>
        </>
      }>
        {payTarget && (
          <div className="space-y-3">
            <div className="bg-ink-50 rounded p-3 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-ink-500">商户</span><span>{mName(payTarget.merchantId)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">提现金额</span><span className="font-mono font-semibold">{money(payTarget.amount)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">收款方式</span><span>{payTarget.channel === "alipay" ? "支付宝" : payTarget.channel === "wechat" ? "微信" : "银行"}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">收款账户</span><span className="font-mono text-xs">{payTarget.account}</span></div>
            </div>
            <Field label="打款凭证号" required hint="用于对账,可自动生成">
              <input className="input" value={voucher} onChange={(e) => setVoucher(e.target.value)} placeholder="如 WD20250701001" />
            </Field>
            <p className="text-xs text-warning">确认后将从商户冻结余额中扣减该笔金额。</p>
          </div>
        )}
      </Modal>

      {/* 驳回弹窗 */}
      <Modal open={!!rejectTarget} onClose={() => { setRejectTarget(null); setReason(""); }} title="驳回提现" footer={
        <>
          <button className="btn-secondary" onClick={() => { setRejectTarget(null); setReason(""); }}>取消</button>
          <button className="btn-danger" onClick={doReject}><XCircle size={14} /> 确认驳回</button>
        </>
      }>
        {rejectTarget && (
          <div className="space-y-3">
            <div className="bg-ink-50 rounded p-3 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-ink-500">商户</span><span>{mName(rejectTarget.merchantId)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">提现金额</span><span className="font-mono font-semibold">{money(rejectTarget.amount)}</span></div>
            </div>
            <Field label="驳回原因" required hint="驳回后金额将退回商户可用余额">
              <textarea className="input min-h-[80px]" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="请说明驳回原因" />
            </Field>
          </div>
        )}
      </Modal>

      {/* 自动提现配置弹窗 */}
      <Modal open={showAutoCfg} onClose={() => setShowAutoCfg(false)} title="自动提现配置" footer={
        <>
          <button className="btn-secondary" onClick={() => setShowAutoCfg(false)}>取消</button>
          <button className="btn-primary" onClick={() => {
            adminService.updateConfig({ autoWithdrawLimit: Number(autoLimit) || 0 });
            adminService.log("更新自动提现配置", "/admin/finance/withdraw", `额度 ${autoLimit}`);
            toast.success("配置已保存"); setShowAutoCfg(false);
          }}><Save size={14} /> 保存</button>
        </>
      }>
        <Field label="免审额度(元)" hint="单笔提现 ≤ 此值时自动打款,超出则进入人工审核队列">
          <input className="input" type="number" value={autoLimit} onChange={(e) => setAutoLimit(e.target.value)} />
        </Field>
        <p className="mt-3 text-xs text-ink-500">当前额度:<span className="font-mono text-ink-700">{money(cfg.autoWithdrawLimit || 500)}</span></p>
      </Modal>
    </div>
  );
}
