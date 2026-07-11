import { useState } from "react";
import { useParams, useNavigate, Navigate, Link } from "react-router-dom";
import { CreditCard, ShieldCheck, ChevronDown, ChevronUp, Loader2, ArrowRight, Info, Wallet, Package } from "lucide-react";
import { orderService } from "../../services/order";
import { yipayService } from "../../services/yipay";
import { money } from "../../lib/format";
import { StatusBadge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import type { PayChannel } from "../../types";

export function Pay() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [method, setMethod] = useState<PayChannel>("alipay");
  const [showParams, setShowParams] = useState(false);
  const [paying, setPaying] = useState(false);

  const order = orderId ? orderService.get(orderId) : null;

  if (!order) {
    return (
      <div className="container max-w-2xl py-16">
        <div className="card">
          <EmptyState
            title="订单不存在"
            hint="未找到对应的订单,请确认支付链接是否正确或前往订单查询页查看。"
            icon={<Package size={40} strokeWidth={1.2} />}
            action={<Link to="/query" className="btn-primary btn-sm">前往订单查询</Link>}
          />
        </div>
      </div>
    );
  }

  // 已支付/已发货,直接跳转结果页
  if (order.status === "paid" || order.status === "shipped") {
    return <Navigate to={`/pay/return?orderId=${order.id}`} replace />;
  }

  const params = yipayService.buildPayment(order);
  const gatewayUrl = yipayService.buildGatewayUrl(order);

  const handlePay = async () => {
    setPaying(true);
    try {
      yipayService.logPayment({
        orderId: order.id,
        orderNo: order.orderNo,
        channel: method,
        amount: order.amount,
        status: "success",
        params: JSON.stringify(params),
      });
      await orderService.payCallback(order.id);
      toast.success("支付成功");
      navigate(`/pay/return?orderId=${order.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "支付处理失败");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="container max-w-2xl py-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-3 py-1 text-xs mb-3">
          <Wallet size={14} /> 收银台
        </div>
        <h1 className="font-serif text-2xl font-bold text-ink-900 mb-1">订单支付</h1>
        <p className="text-sm text-ink-500">请确认订单信息并选择支付方式完成付款</p>
      </div>

      {/* 订单信息 */}
      <div className="card overflow-hidden mb-5">
        <div className="px-5 py-3 border-b border-ink-200 bg-ink-50/60 flex items-center justify-between">
          <span className="text-sm font-medium text-ink-800">订单信息</span>
          <StatusBadge status={order.status} />
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-sm mb-3">
            <span className="text-ink-500">订单号</span>
            <span className="font-mono text-ink-800">{order.orderNo}</span>
          </div>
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
          <div className="flex items-center justify-between pt-3 border-t border-ink-100">
            <span className="text-sm font-medium text-ink-700">应付金额</span>
            <span className="font-mono text-2xl text-brand-600 font-bold tabular">{money(order.amount)}</span>
          </div>
        </div>
      </div>

      {/* 支付方式 */}
      <div className="card p-5 mb-5">
        <div className="text-sm font-medium text-ink-800 mb-3">选择支付方式</div>
        <div className="grid grid-cols-2 gap-3">
          <PayMethod
            active={method === "alipay"}
            onClick={() => setMethod("alipay")}
            title="支付宝"
            desc="推荐 · 即时到账"
          />
          <PayMethod
            active={method === "wechat"}
            onClick={() => setMethod("wechat")}
            title="微信支付"
            desc="微信扫码支付"
          />
        </div>

        <button
          onClick={handlePay}
          className="btn-primary w-full mt-5"
          disabled={paying}
        >
          {paying ? (
            <>
              <Loader2 size={16} className="animate-spin" /> 支付处理中...
            </>
          ) : (
            <>
              <CreditCard size={16} /> 确认支付 {money(order.amount)}
            </>
          )}
        </button>

        <div className="mt-3 flex items-start gap-1.5 text-xs text-ink-400">
          <ShieldCheck size={13} className="mt-0.5 shrink-0" />
          <span>本平台采用易支付协议,通过 MD5 签名验签保障支付安全。当前为演示环境,点击支付将模拟完成回调。</span>
        </div>
      </div>

      {/* 易支付参数 */}
      <div className="card overflow-hidden">
        <button
          onClick={() => setShowParams(!showParams)}
          className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium text-ink-800 hover:bg-ink-50/60"
        >
          <span className="flex items-center gap-2">
            <Info size={15} className="text-brand-600" /> 易支付参数(开发者预览)
          </span>
          {showParams ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {showParams && (
          <div className="px-5 pb-5 border-t border-ink-100">
            <p className="text-xs text-ink-400 mt-3 mb-2">
              以下为通过 <code className="font-mono text-ink-600">yipayService.buildPayment(order)</code> 生成的下单参数(含 MD5 签名),生产环境将跳转至易支付网关。
            </p>
            <div className="rounded-md border border-ink-200 bg-ink-900 text-ink-100 p-4 overflow-x-auto">
              <pre className="font-mono text-xs leading-relaxed whitespace-pre">{JSON.stringify(params, null, 2)}</pre>
            </div>
            <div className="mt-3">
              <div className="text-xs text-ink-500 mb-1">网关跳转地址(GET)</div>
              <code className="card-secret block font-mono text-[11px] break-all">{gatewayUrl}</code>
            </div>
          </div>
        )}
      </div>

      <div className="text-center mt-5">
        <Link to={`/query`} className="link text-xs inline-flex items-center gap-0.5">
          前往订单查询 <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

function PayMethod({ active, onClick, title, desc }: { active: boolean; onClick: () => void; title: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left p-4 rounded-md border transition-all ${
        active ? "border-brand-500 bg-brand-50/50 ring-1 ring-brand-500/30" : "border-ink-200 hover:border-brand-300"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium text-ink-800 text-sm">{title}</span>
        <span
          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
            active ? "border-brand-500" : "border-ink-300"
          }`}
        >
          {active && <span className="w-2 h-2 rounded-full bg-brand-500" />}
        </span>
      </div>
      <p className="text-xs text-ink-500 mt-1">{desc}</p>
    </button>
  );
}
