import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Copy, ShoppingCart, FileSearch, ArrowRight, Package } from "lucide-react";
import { orderService } from "../../services/order";
import { merchantService } from "../../services/merchant";
import { money, fmtDate } from "../../lib/format";
import { StatusBadge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import type { Order } from "../../types";

export function OrderQuery() {
  const toast = useToast();
  const [orderNo, setOrderNo] = useState("");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  const handleQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNo || !contact) {
      toast.error("请输入订单号与联系方式");
      return;
    }
    const found = orderService.query(orderNo.trim(), contact.trim());
    setOrder(found);
    setSearched(true);
    if (found) toast.success("订单查询成功");
    else toast.error("未找到匹配的订单");
  };

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => toast.success("已复制到剪贴板"),
      () => toast.error("复制失败,请手动选择复制")
    );
  };

  const merchant = order ? merchantService.getById(order.merchantId) : null;

  return (
    <div className="container max-w-3xl py-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-3 py-1 text-xs mb-3">
          <FileSearch size={14} /> 订单查询
        </div>
        <h1 className="font-serif text-2xl font-bold text-ink-900 mb-1">查询您的订单</h1>
        <p className="text-sm text-ink-500">凭订单号与下单时填写的联系方式查询订单及卡密</p>
      </div>

      {/* 查询表单 */}
      <form onSubmit={handleQuery} className="card p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3">
          <div>
            <label className="label">订单号</label>
            <input
              className="input"
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value)}
              placeholder="如:CH202501011200001234"
            />
          </div>
          <div>
            <label className="label">联系方式</label>
            <input
              className="input"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="下单时填写的邮箱/手机号"
            />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full md:w-auto">
              <Search size={16} /> 查询
            </button>
          </div>
        </div>
        <p className="text-xs text-ink-400 mt-3">无需登录即可查询,订单号与联系方式需同时匹配。</p>
      </form>

      {/* 查询结果 */}
      {searched && !order && (
        <div className="card">
          <EmptyState
            title="未找到匹配的订单"
            hint="请检查订单号与联系方式是否正确,或联系商户/客服协助查询。"
            icon={<FileSearch size={40} strokeWidth={1.2} />}
            action={<Link to="/" className="btn-ghost btn-sm">返回首页</Link>}
          />
        </div>
      )}

      {order && (
        <div className="card overflow-hidden">
          {/* 订单头部 */}
          <div className="px-5 py-4 border-b border-ink-200 bg-ink-50/60 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ShoppingCart size={16} className="text-brand-600" />
              <span className="font-medium text-ink-800">订单详情</span>
              <StatusBadge status={order.status} />
            </div>
            <button onClick={() => copy(order.orderNo)} className="text-xs text-ink-500 hover:text-brand-600 inline-flex items-center gap-1">
              <Copy size={12} /> {order.orderNo}
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* 基本信息 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <Info label="商户" value={merchant?.name || "-"} />
              <Info label="订单金额" value={money(order.amount)} mono />
              <Info label="下单时间" value={fmtDate(order.createdAt)} />
              <Info label="联系方式" value={order.contact} />
            </div>

            {/* 商品明细 */}
            <div>
              <div className="text-xs font-medium text-ink-500 mb-2">商品明细</div>
              <div className="rounded-md border border-ink-200 divide-y divide-ink-100">
                {order.items.map((it) => (
                  <div key={it.productId} className="flex items-center justify-between px-4 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <Package size={15} className="text-ink-400 shrink-0" />
                      <span className="text-sm text-ink-700 truncate">{it.name}</span>
                    </div>
                    <div className="text-sm text-ink-600 font-mono tabular shrink-0">
                      {money(it.price)} × {it.qty}
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between px-4 py-2.5 bg-ink-50/60">
                  <span className="text-sm font-medium text-ink-700">实付金额</span>
                  <span className="font-mono text-lg text-brand-600 font-bold tabular">{money(order.amount)}</span>
                </div>
              </div>
            </div>

            {/* 卡密 */}
            {order.cards && order.cards.length > 0 && (
              <div>
                <div className="text-xs font-medium text-ink-500 mb-2">卡密(已发货)</div>
                <div className="space-y-2">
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

            {/* 操作 */}
            <div className="flex gap-2 pt-2 border-t border-ink-100">
              {order.status === "pending" && (
                <Link to={`/pay/${order.id}`} className="btn-primary btn-sm">
                  前往支付 <ArrowRight size={14} />
                </Link>
              )}
              <Link to="/" className="btn-ghost btn-sm">返回首页</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs text-ink-400">{label}</div>
      <div className={`text-sm text-ink-800 mt-0.5 ${mono ? "font-mono tabular" : ""}`}>{value}</div>
    </div>
  );
}
