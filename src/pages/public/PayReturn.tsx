import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, Clock, Copy, Package, ArrowRight, Home, Search, AlertCircle } from "lucide-react";
import { orderService } from "../../services/order";
import { money, fmtDate } from "../../lib/format";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";

export function PayReturn() {
  const [search] = useSearchParams();
  const orderId = search.get("orderId") || "";
  const order = orderId ? orderService.get(orderId) : null;
  const toast = useToast();

  if (!order) {
    return (
      <div className="container max-w-2xl py-16">
        <div className="card">
          <EmptyState
            title="订单信息缺失"
            hint="未能在地址中识别到有效的订单信息,请通过订单查询页查看订单状态。"
            icon={<AlertCircle size={40} strokeWidth={1.2} />}
            action={<Link to="/query" className="btn-primary btn-sm">前往订单查询</Link>}
          />
        </div>
      </div>
    );
  }

  const isPresale = order.status === "presale_pending";

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => toast.success("已复制到剪贴板"),
      () => toast.error("复制失败,请手动选择复制")
    );
  };

  return (
    <div className="container max-w-2xl py-8">
      {/* 结果头部 */}
      <div className="card p-8 text-center mb-5">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
            isPresale ? "bg-gold-50 text-gold-500" : "bg-success/10 text-success"
          }`}
        >
          {isPresale ? <Clock size={32} /> : <CheckCircle2 size={32} />}
        </div>
        <h1 className="font-serif text-2xl font-bold text-ink-900 mb-2">
          {isPresale ? "预售订单支付成功" : "支付成功"}
        </h1>
        <p className="text-sm text-ink-500">
          {isPresale
            ? "预售订单支付成功,等待开售后自动发货"
            : "您的订单已支付完成,卡密已自动发货,请妥善保管"}
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-ink-200 bg-ink-50/60 px-4 py-2">
          <span className="text-xs text-ink-500">订单号</span>
          <span className="font-mono text-sm text-ink-800">{order.orderNo}</span>
          <button onClick={() => copy(order.orderNo)} className="text-ink-400 hover:text-brand-600">
            <Copy size={13} />
          </button>
        </div>
      </div>

      {/* 订单摘要 */}
      <div className="card overflow-hidden mb-5">
        <div className="px-5 py-3 border-b border-ink-200 bg-ink-50/60 text-sm font-medium text-ink-800">
          订单摘要
        </div>
        <div className="p-5">
          <div className="rounded-md border border-ink-200 divide-y divide-ink-100 mb-4">
            {order.items.map((it) => (
              <div key={it.productId} className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Package size={15} className="text-ink-400 shrink-0" />
                  <span className="text-sm text-ink-700 truncate">{it.name}</span>
                </div>
                <span className="text-sm text-ink-600 font-mono tabular shrink-0">
                  {money(it.price)} × {it.qty}
                </span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-ink-400">实付金额</div>
              <div className="font-mono text-lg text-brand-600 font-bold tabular mt-0.5">{money(order.amount)}</div>
            </div>
            <div>
              <div className="text-xs text-ink-400">支付时间</div>
              <div className="text-sm text-ink-800 mt-0.5">{fmtDate(order.payAt || order.createdAt)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 卡密交付 */}
      {!isPresale && order.cards && order.cards.length > 0 && (
        <div className="card overflow-hidden mb-5">
          <div className="px-5 py-3 border-b border-ink-200 bg-success/5 text-sm font-medium text-ink-800 flex items-center gap-2">
            <CheckCircle2 size={15} className="text-success" /> 已交付卡密({order.cards.length} 条)
          </div>
          <div className="p-5 space-y-2">
            {order.cards.map((c, i) => (
              <div key={c.id} className="flex items-center gap-2">
                <span className="text-xs text-ink-400 w-8 shrink-0">#{i + 1}</span>
                <code className="card-secret flex-1">{c.content}</code>
                <button onClick={() => copy(c.content)} className="btn-ghost btn-sm shrink-0">
                  <Copy size={13} /> 复制
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isPresale && (
        <div className="card p-5 mb-5 border-gold-200 bg-gold-50/40">
          <div className="flex items-start gap-2 text-sm text-gold-700">
            <Clock size={18} className="shrink-0 mt-0.5" />
            <div>
              <div className="font-medium">该订单为预售订单</div>
              <p className="text-xs text-gold-600 mt-1">支付成功后等待商品开售,系统将在开售后自动发货,届时可通过订单查询页查看卡密。</p>
            </div>
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex gap-2 justify-center">
        <Link to="/query" className="btn-secondary">
          <Search size={16} /> 查看订单
        </Link>
        <Link to="/" className="btn-primary">
          <Home size={16} /> 返回首页 <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
