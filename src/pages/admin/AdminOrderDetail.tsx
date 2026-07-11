import { useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw, Tag, RotateCcw, CreditCard, MapPin, Clock, FileText, KeyRound } from "lucide-react";
import { orderService } from "../../services/order";
import { merchantService } from "../../services/merchant";
import { adminService } from "../../services/admin";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Field, Select } from "../../components/ui/Form";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import { money, fmtDate, fromNow, maskSecret } from "../../lib/format";
import type { Order, OperationLog, OrderItem, CardSecret } from "../../types";

export function AdminOrderDetail() {
  const { id = "" } = useParams();
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const order = useMemo<Order | null>(() => orderService.get(id), [id, tick]);
  const merchantName = useMemo(() => {
    if (!order) return "";
    return merchantService.getById(order.merchantId)?.name || order.merchantId.slice(0, 8);
  }, [order]);
  const relatedLogs = useMemo<OperationLog[]>(() => {
    if (!order) return [];
    return adminService.opLogs().filter((l) => l.target === order.id || l.detail.includes(order.orderNo)).slice(0, 20);
  }, [order, tick]);

  const [markOpen, setMarkOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [mark, setMark] = useState("");
  const [refundReason, setRefundReason] = useState("");

  if (!order) {
    return (
      <div>
        <PageHeader title="订单详情" subtitle="管理控制台 · 订单管理" breadcrumb={<Link to="/admin/orders" className="link"><ArrowLeft size={12} /> 返回订单列表</Link>} />
        <div className="card"><EmptyState title="订单不存在" action={<Link to="/admin/orders" className="btn-primary">返回订单列表</Link>} /></div>
      </div>
    );
  }

  const onMark = async () => {
    if (!mark.trim()) { toast.warning("请输入标记内容"); return; }
    await orderService.mark(order.id, mark);
    adminService.log("订单标记", order.id, `${order.orderNo} → ${mark}`);
    toast.success("订单标记已更新");
    setMarkOpen(false); setMark(""); refresh();
  };
  const onRefund = async () => {
    if (!refundReason.trim()) { toast.warning("请填写退款原因"); return; }
    await orderService.refund(order.id, refundReason);
    adminService.log("订单退款", order.id, `${order.orderNo} 原因:${refundReason}`);
    toast.success("已退款,余额已退回买家,商户收入已扣减");
    setRefundOpen(false); setRefundReason(""); refresh();
  };

  const itemColumns: Column<OrderItem & { id: string }>[] = [
    { key: "name", title: "商品", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "price", title: "单价", align: "right", render: (r) => <span className="font-mono tabular">{money(r.price)}</span> },
    { key: "qty", title: "数量", align: "right", render: (r) => <span className="font-mono tabular">×{r.qty}</span> },
    { key: "subtotal", title: "小计", align: "right", render: (r) => <span className="font-mono tabular font-semibold">{money(r.price * r.qty)}</span> },
  ];
  const itemRows = order.items.map((it, i) => ({ ...it, id: String(i) }));

  const logColumns: Column<OperationLog>[] = [
    { key: "action", title: "操作", render: (r) => <Badge tone="brand">{r.action}</Badge> },
    { key: "adminName", title: "操作员", render: (r) => <span className="text-xs">{r.adminName}</span> },
    { key: "detail", title: "详情", render: (r) => <span className="text-xs text-ink-500">{r.detail || "-"}</span> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title={`订单详情 · ${order.orderNo}`}
        subtitle="管理控制台 · 订单管理"
        breadcrumb={<Link to="/admin/orders" className="link"><ArrowLeft size={12} /> 返回订单列表</Link>}
        actions={
          <>
            <button className="btn-secondary btn-sm" onClick={() => { setMark(order.mark || ""); setMarkOpen(true); }}><Tag size={14} /> 标记</button>
            <button className="btn-danger btn-sm" onClick={() => { setRefundReason(order.refundReason || ""); setRefundOpen(true); }} disabled={order.status === "refunded"}><RotateCcw size={14} /> 退款</button>
            <button className="btn-ghost btn-sm" onClick={refresh}><RefreshCw size={14} /> 刷新</button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 订单信息 */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-base flex items-center gap-2"><FileText size={16} className="text-brand-500" /> 订单信息</h3>
            <StatusBadge status={order.status} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <Info label="订单号" value={<span className="font-mono text-xs">{order.orderNo}</span>} />
            <Info label="商户" value={<Link to={`/admin/merchants/${order.merchantId}`} className="link">{merchantName}</Link>} />
            <Info label="买家联系方式" value={<span className="font-mono text-xs">{maskSecret(order.contact)}</span>} />
            <Info label="订单金额" value={<span className="font-mono tabular font-semibold">{money(order.amount)}</span>} />
            <Info label="手续费" value={<span className="font-mono tabular text-ink-500">{money(order.fee)}</span>} />
            <Info label="支付通道" value={<Badge tone="info"><CreditCard size={11} /> {order.payChannel}</Badge>} />
            <Info label="下单时间" value={<span className="text-xs"><Clock size={11} className="inline" /> {fmtDate(order.createdAt)}</span>} />
            <Info label="支付时间" value={order.payAt ? <span className="text-xs">{fmtDate(order.payAt)}</span> : "-"} />
            <Info label="发货时间" value={order.shipAt ? <span className="text-xs">{fmtDate(order.shipAt)}</span> : "-"} />
            <Info label="买家 IP" value={<span className="font-mono text-xs"><MapPin size={11} className="inline" /> {order.ip}</span>} />
            <Info label="订单标记" value={order.mark ? <Badge tone="gold">{order.mark}</Badge> : <span className="text-ink-400">无</span>} />
            <Info label="退款原因" value={order.refundReason ? <span className="text-xs text-danger">{order.refundReason}</span> : <span className="text-ink-400">-</span>} />
          </div>
        </div>

        {/* 金额汇总 */}
        <div className="card p-5">
          <h3 className="section-title text-base mb-3">金额汇总</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-500">商品总额</span><span className="font-mono tabular">{money(order.amount)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">平台手续费</span><span className="font-mono tabular text-gold-600">{money(order.fee)}</span></div>
            <div className="flex justify-between border-t border-ink-100 pt-2"><span className="text-ink-600 font-medium">商户实收</span><span className="font-mono tabular font-semibold text-success">{money(order.amount - order.fee)}</span></div>
          </div>
          <div className="mt-4 pt-4 border-t border-ink-100 text-xs text-ink-400 leading-relaxed">
            退款将同步执行:订单状态置为已退款、卡密库存回退、商户收入扣减。
          </div>
        </div>
      </div>

      {/* 商品明细 */}
      <div className="mt-4">
        <h3 className="section-title text-base mb-3">商品明细</h3>
        <DataTable columns={itemColumns} rows={itemRows} />
      </div>

      {/* 已发卡密 */}
      <div className="mt-4">
        <h3 className="section-title text-base mb-3 flex items-center gap-2"><KeyRound size={16} className="text-gold-500" /> 已发卡密</h3>
        {order.cards && order.cards.length > 0 ? (
          <div className="card p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {order.cards.map((c: CardSecret) => (
                <div key={c.id} className="flex items-center justify-between gap-2">
                  <span className="card-secret flex-1">{c.content}</span>
                  <Badge tone={c.status === "sold" ? "success" : "neutral"}>{c.status === "sold" ? "已售" : c.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card"><EmptyState title="暂无卡密" hint="订单支付后自动发卡,或手动发货后显示" icon={<KeyRound size={36} strokeWidth={1.2} />} /></div>
        )}
      </div>

      {/* 相关操作日志 */}
      <div className="mt-4">
        <h3 className="section-title text-base mb-3">相关操作日志</h3>
        {relatedLogs.length === 0 ? (
          <div className="card"><EmptyState title="暂无操作日志" /></div>
        ) : (
          <DataTable columns={logColumns} rows={relatedLogs} />
        )}
      </div>

      {/* 标记弹窗 */}
      <Modal open={markOpen} onClose={() => { setMarkOpen(false); setMark(""); }} title="订单标记" footer={
        <>
          <button className="btn-secondary" onClick={() => { setMarkOpen(false); setMark(""); }}>取消</button>
          <button className="btn-primary" onClick={onMark}><Tag size={14} /> 确认标记</button>
        </>
      }>
        <Field label="标记内容" required hint="用于内部备注,如:大额、可疑、优先处理">
          <Select value={mark} onChange={setMark} options={[
            { label: "请选择或手动输入", value: "" },
            { label: "大额订单", value: "大额" },
            { label: "可疑订单", value: "可疑" },
            { label: "优先处理", value: "优先" },
            { label: "已跟进", value: "已跟进" },
          ]} />
          <input className="input mt-2" value={mark} onChange={(e) => setMark(e.target.value)} placeholder="或手动输入标记" />
        </Field>
      </Modal>

      {/* 退款弹窗 */}
      <Modal open={refundOpen} onClose={() => { setRefundOpen(false); setRefundReason(""); }} title="订单退款" footer={
        <>
          <button className="btn-secondary" onClick={() => { setRefundOpen(false); setRefundReason(""); }}>取消</button>
          <button className="btn-danger" onClick={onRefund}><RotateCcw size={14} /> 确认退款</button>
        </>
      }>
        <div className="space-y-3">
          <div className="bg-danger/5 border border-danger/20 rounded p-3 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-ink-500">订单号</span><span className="font-mono text-xs">{order.orderNo}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">退款金额</span><span className="font-mono font-semibold text-danger">{money(order.amount)}</span></div>
          </div>
          <Field label="退款原因" required hint="退款后将扣减商户收入、回退卡密库存">
            <textarea className="input min-h-[80px]" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="请说明退款原因" />
          </Field>
          <p className="text-xs text-warning">此操作不可撤销,请确认后执行。</p>
        </div>
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="text-sm text-ink-800">{value}</div>
    </div>
  );
}
