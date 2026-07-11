import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, ShoppingCart, Coins, RotateCcw, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { orderService } from "../../services/order";
import { productService } from "../../services/product";
import type { Order, Product } from "../../types";
import { money, num, compact } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { BarChart } from "../../components/ui/Chart";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Badge } from "../../components/ui/Badge";

export function MerchantStatsSales() {
  const { merchant } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!merchant) return;
    setOrders(orderService.list({ merchantId: merchant.id, pageSize: 9999 }).rows);
    setProducts(productService.byMerchant(merchant.id));
  }, [merchant?.id]);

  const summary = useMemo(() => {
    const paid = orders.filter((o) => ["paid", "shipped", "closed"].includes(o.status));
    const totalAmount = +paid.reduce((s, o) => s + o.amount, 0).toFixed(2);
    const refunded = orders.filter((o) => o.status === "refunded").length;
    const refundRate = paid.length + refunded > 0 ? (refunded / (paid.length + refunded)) * 100 : 0;
    const avg = paid.length > 0 ? totalAmount / paid.length : 0;
    return { totalAmount, totalOrders: paid.length, avg: +avg.toFixed(2), refundRate: +refundRate.toFixed(1) };
  }, [orders]);

  const trend = useMemo(() => {
    const today = new Date().setHours(0, 0, 0, 0);
    const arr: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const start = today - i * 86400000;
      const end = start + 86400000;
      const amt = orders
        .filter((o) => o.createdAt >= start && o.createdAt < end && ["paid", "shipped", "closed"].includes(o.status))
        .reduce((s, o) => s + o.amount, 0);
      const d = new Date(start);
      arr.push({ label: `${d.getMonth() + 1}/${d.getDate()}`, value: +amt.toFixed(2) });
    }
    return arr;
  }, [orders]);

  const topProducts = useMemo(() => [...products].sort((a, b) => b.sold - a.sold).slice(0, 10), [products]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const columns: Column<Product>[] = [
    { key: "name", title: "商品", render: (p) => <span className="font-medium text-ink-800">{p.name}</span> },
    { key: "price", title: "价格", align: "right", render: (p) => <span className="font-mono tabular text-ink-900">{money(p.price)}</span> },
    { key: "sold", title: "销量", align: "right", render: (p) => <span className="font-mono tabular text-ink-700">{num(p.sold)}</span> },
    { key: "amount", title: "销售额", align: "right", render: (p) => <span className="font-mono tabular text-brand-600 font-medium">{money(p.price * p.sold)}</span> },
    { key: "status", title: "状态", render: (p) => <Badge tone={p.status === "on_sale" ? "success" : "neutral"}>{p.status === "on_sale" ? "在售" : "下架"}</Badge> },
  ];

  return (
    <div>
      <PageHeader title="销售统计" subtitle="销售额、订单与商品销量分析" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="总销售额" value={money(summary.totalAmount)} hint="已支付订单累计" icon={<Coins size={20} />} tone="gold" />
        <StatCard title="总订单" value={num(summary.totalOrders)} hint="已支付订单数" icon={<ShoppingCart size={20} />} tone="brand" />
        <StatCard title="客单价" value={money(summary.avg)} hint="平均每单金额" icon={<TrendingUp size={20} />} tone="success" />
        <StatCard title="退款率" value={`${summary.refundRate}%`} hint="退款/总订单" icon={<RotateCcw size={20} />} tone="warning" />
      </div>

      <div className="card p-5 mt-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title text-base">近 7 日销售额</h3>
          <span className="text-xs text-ink-400">单位:元</span>
        </div>
        <BarChart data={trend} height={220} valueFormatter={(v) => money(v)} />
      </div>

      <div className="card p-5 mt-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title text-base">热销商品 TOP 10</h3>
          <Link to="/merchant/products" className="link text-xs">查看全部商品</Link>
        </div>
        <DataTable columns={columns} rows={topProducts} empty="暂无销售数据" />
      </div>
    </div>
  );
}
