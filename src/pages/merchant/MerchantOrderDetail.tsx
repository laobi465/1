import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Copy, Flag, RotateCcw, AlertTriangle, Clock, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { orderService } from "../../services/order";
import type { Order } from "../../types";
import { money, fmtDate, maskSecret } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatusBadge, Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Field } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

export function MerchantOrderDetail() {
  const { id } = useParams();
  const { merchant } = useAuthStore();
  const toast = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [markOpen, setMarkOpen] = useState(false);
  const [markVal, setMarkVal] = useState("");
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");

  useEffect(() => {
    if (!id) return;
    const o = orderService.get(id);
    setOrder(o);
    setMarkVal(o?.mark || "");
  }, [id]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  if (!order) return <div className="card py-16 text-center text-sm text-ink-400">订单不存在或已删除</div>;

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text);
    toast.success("已复制到剪贴板");
  };

  const onSaveMark = async () => {
    await orderService.mark(order.id, markVal);
    setOrder({ ...order, mark: markVal });
    toast.success("标记已更新");
    setMarkOpen(false);
  };

  const onRefund = async () => {
    if (!refundReason.trim()) { toast.error("请填写退款原因"); return; }
    await orderService.refund(order.id, refundReason.trim());
    toast.success("退款已处理");
    setRefundOpen(false);
    setOrder({ ...order, status: "refunded", refundReason: refundReason.trim() });
  };

  const net = +(order.amount - order.fee).toFixed(2);
  const timeline = [
    { label: "订单创建", time: order.createdAt, done: true },
    { label: "支付完成", time: order.payAt, done: !!order.payAt },
    { label: "发货完成", time: order.shipAt, done: !!order.shipAt },
    { label: "订单关闭", time: order.status === "closed" ? order.createdAt : undefined, done: order.status === "closed" },
  ];

  return (
    <div>
      <PageHeader
        title={`订单详情 ${order.orderNo}`}
        subtitle={fmtDate(order.createdAt)}
        breadcrumb={<Link to="/merchant/orders" className="link inline-flex items-center gap-1"><ArrowLeft size={12} /> 订单列表</Link>}
        actions={
          <>
            <button className="btn-secondary" onClick={() => setMarkOpen(true)}><Flag size={14} /> 标记</button>
            {order.status !== "refunded" && order.status !== "closed" && (
              <button className="btn-danger" onClick={() => setRefundOpen(true)}><RotateCcw size={14} /> 退款</button>
            )}
          </>
        }
      />

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2 space-y-5">
          <div>
            <h3 className="section-title text-base mb-3">订单信息</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <DescItem label="订单号" value={<span className="font-mono text-xs">{order.orderNo}</span>} />
              <DescItem label="订单状态" value={<StatusBadge status={order.status} />} />
              <DescItem label="支付方式" value={<Badge tone="neutral">{order.payChannel}</Badge>} />
              <DescItem label="买家联系方式" value={maskSecret(order.contact)} />
              <DescItem label="下单 IP" value={<span className="font-mono text-xs">{order.ip}</span>} />
              <DescItem label="下单时间" value={fmtDate(order.createdAt)} />
              {order.mark && <DescItem label="标记备注" value={<span className="text-warning">{order.mark}</span>} />}
            </div>
          </div>

          <div>
            <h3 className="section-title text-base mb-3">商品明细</h3>
            <div className="card overflow-hidden">
              <table className="table-base">
                <thead><tr><th>商品</th><th className="text-right">单价</th><th className="text-right">数量</th><th className="text-right">小计</th></tr></thead>
                <tbody>
                  {order.items.map((it) => (
                    <tr key={it.productId}>
                      <td className="text-ink-700">{it.name}</td>
                      <td className="text-right font-mono tabular">{money(it.price)}</td>
                      <td className="text-right font-mono tabular">{it.qty}</td>
                      <td className="text-right font-mono tabular">{money(it.price * it.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {order.cards && order.cards.length > 0 && (
            <div>
              <h3 className="section-title text-base mb-3">已交付卡密</h3>
              <div className="space-y-2">
                {order.cards.map((c) => (
                  <div key={c.id} className="flex items-center gap-2">
                    <span className="card-secret flex-1">{c.content}</span>
                    <button className="btn-ghost btn-sm" onClick={() => copy(c.content)}><Copy size={13} /> 复制</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="section-title text-base mb-3">金额明细</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-ink-500">订单金额</span><span className="font-mono tabular text-ink-900">{money(order.amount)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">平台手续费</span><span className="font-mono tabular text-danger">-{money(order.fee)}</span></div>
              <div className="divider my-2" />
              <div className="flex justify-between"><span className="text-ink-700 font-medium">商户到账</span><span className="font-mono tabular text-success font-semibold">{money(net)}</span></div>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="section-title text-base mb-3">订单时间线</h3>
            <div className="space-y-3">
              {timeline.map((t, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  {t.done ? <CheckCircle2 size={15} className="text-success mt-0.5" /> : <Clock size={15} className="text-ink-300 mt-0.5" />}
                  <div>
                    <div className={`text-sm ${t.done ? "text-ink-700" : "text-ink-400"}`}>{t.label}</div>
                    <div className="text-xs text-ink-400">{t.time ? fmtDate(t.time) : "—"}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {order.refundReason && (
            <div className="card p-5 border-danger/30">
              <h3 className="section-title text-base mb-2 text-danger">退款信息</h3>
              <p className="text-sm text-ink-600">{order.refundReason}</p>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={markOpen}
        onClose={() => setMarkOpen(false)}
        title="标记订单"
        footer={<><button className="btn-ghost" onClick={() => setMarkOpen(false)}>取消</button><button className="btn-primary" onClick={onSaveMark}>保存</button></>}
      >
        <Field label="标记备注" hint="用于内部备注,如加急、已联系等">
          <input className="input" value={markVal} onChange={(e) => setMarkVal(e.target.value)} placeholder="输入备注" />
        </Field>
      </Modal>

      <Modal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        title="订单退款"
        footer={<><button className="btn-ghost" onClick={() => setRefundOpen(false)}>取消</button><button className="btn-danger" onClick={onRefund}>确认退款</button></>}
      >
        <p className="text-sm text-ink-600 mb-3">退款将退回买家款项并扣减商户余额,卡密库存将回滚。请谨慎操作。</p>
        <Field label="退款原因" required>
          <textarea className="input min-h-[80px]" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="请填写退款原因" />
        </Field>
      </Modal>
    </div>
  );
}

function DescItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="text-xs text-ink-400 mb-0.5">{label}</div>
      <div className="text-ink-800">{value}</div>
    </div>
  );
}
