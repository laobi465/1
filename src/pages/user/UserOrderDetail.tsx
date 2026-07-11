import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Copy, CheckCircle2, Clock, CreditCard, Package, ArrowLeft, ChevronRight } from "lucide-react";
import { orderService } from "../../services/order";
import { merchantService } from "../../services/merchant";
import { money, fmtDate } from "../../lib/format";
import { StatusBadge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";

export function UserOrderDetail() {
  const { orderId = "" } = useParams();
  const toast = useToast();
  const order = orderService.get(orderId);

  if (!order) {
    return (
      <EmptyState
        title="订单不存在"
        hint="订单号无效或已被删除"
        action={<Link to="/user/orders" className="btn-primary">返回订单列表</Link>}
      />
    );
  }

  const merchant = merchantService.getById(order.merchantId);

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => toast.success("卡密已复制"),
      () => toast.error("复制失败,请手动复制")
    );
  };

  const timeline = [
    { label: "创建订单", time: order.createdAt, done: true },
    { label: "完成支付", time: order.payAt, done: !!order.payAt },
    { label: "商品发货", time: order.shipAt, done: !!order.shipAt },
  ];

  return (
    <div className="space-y-5">
      <div className="text-xs text-ink-400 flex items-center gap-1">
        <Link to="/user/orders" className="link inline-flex items-center gap-1">
          <ArrowLeft size={12} /> 购买记录
        </Link>
        <ChevronRight size={12} />
        <span className="text-ink-600 font-mono">{order.orderNo}</span>
      </div>

      {/* Status banner */}
      <div className="card p-5 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          {order.status === "pending" && <span className="text-sm text-ink-600">订单待支付,请尽快完成付款</span>}
          {order.status === "shipped" && <span className="text-sm text-ink-600">订单已发货,请查收卡密</span>}
          {order.status === "presale_pending" && <span className="text-sm text-ink-600">预售订单,等待开售后自动发货</span>}
        </div>
        {order.status === "pending" && (
          <Link to={`/pay/${order.id}`} className="btn-primary btn-sm">
            <CreditCard size={14} /> 立即支付
          </Link>
        )}
      </div>

      {/* Cards */}
      <div className="card p-5">
        <h2 className="section-title mb-4">交付卡密</h2>
        {order.status === "pending" ? (
          <EmptyState
            icon={<Clock size={40} strokeWidth={1.2} />}
            title="待支付"
            hint="完成支付后将自动分配卡密"
            action={<Link to={`/pay/${order.id}`} className="btn-primary btn-sm">去支付</Link>}
          />
        ) : order.status === "presale_pending" ? (
          <EmptyState
            icon={<Clock size={40} strokeWidth={1.2} />}
            title="预售中"
            hint="商品开售后将自动发货,请耐心等待"
          />
        ) : order.cards && order.cards.length > 0 ? (
          <div className="space-y-2">
            {order.cards.map((c, i) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="text-xs text-ink-400 font-mono w-8">#{i + 1}</span>
                <code className="card-secret flex-1">{c.content}</code>
                <button
                  className="btn-ghost btn-sm border border-ink-200 rounded"
                  onClick={() => copy(c.content)}
                >
                  <Copy size={13} /> 复制
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Package size={40} strokeWidth={1.2} />}
            title="暂无卡密"
            hint="商户尚未发货,请联系商户"
          />
        )}
      </div>

      {/* Order info */}
      <div className="card p-5">
        <h2 className="section-title mb-4">订单信息</h2>
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-3 text-sm">
          <Row label="订单号" value={<span className="font-mono">{order.orderNo}</span>} />
          <Row label="商户" value={merchant?.name || "-"} />
          <Row label="联系方式" value={order.contact} />
          <Row label="支付方式" value={order.payChannel === "yipay" ? "易支付" : order.payChannel} />
          <Row label="订单金额" value={<span className="font-mono text-brand-600 font-medium">{money(order.amount)}</span>} />
          <Row label="创建时间" value={fmtDate(order.createdAt)} />
        </div>
        <div className="mt-4 pt-4 border-t border-ink-100">
          <h3 className="text-sm font-medium text-ink-700 mb-3">商品明细</h3>
          <div className="space-y-2">
            {order.items.map((it, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-ink-700">
                  {it.name} <span className="text-ink-400">× {it.qty}</span>
                </span>
                <span className="font-mono text-ink-800">{money(it.price * it.qty)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="card p-5">
        <h2 className="section-title mb-4">订单进度</h2>
        <div className="space-y-4">
          {timeline.map((t, i) => (
            <div key={i} className="flex items-center gap-3">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  t.done ? "bg-success/10 text-success" : "bg-ink-100 text-ink-400"
                }`}
              >
                {t.done ? <CheckCircle2 size={15} /> : <Clock size={15} />}
              </div>
              <div className="flex-1 flex items-center justify-between">
                <span className={`text-sm ${t.done ? "text-ink-800" : "text-ink-400"}`}>{t.label}</span>
                <span className="text-xs text-ink-400 font-mono">{t.time ? fmtDate(t.time) : "-"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-500">{label}</span>
      <span className="text-ink-800">{value}</span>
    </div>
  );
}
