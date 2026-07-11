import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart, Wallet, Package, TrendingUp, ArrowRight,
  AlertTriangle, Banknote, Clock,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { orderService } from "../../services/order";
import { financeService } from "../../services/finance";
import { productService } from "../../services/product";
import { money, compact } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { LineChart } from "../../components/ui/Chart";

export function MerchantDashboard() {
  const { merchant, refreshMerchant } = useAuthStore();
  const [stats, setStats] = useState(orderService.stats(merchant?.id));
  const [wallet, setWallet] = useState(financeService.wallet(merchant?.id || ""));
  const [trend, setTrend] = useState<{ label: string; value: number }[]>([]);
  const [todos, setTodos] = useState({ pendingShip: 0, lowStock: 0, pendingWithdraw: 0 });

  useEffect(() => {
    if (!merchant) return;
    refreshMerchant();
    setStats(orderService.stats(merchant.id));
    setWallet(financeService.wallet(merchant.id));

    // 7-day 销售额趋势
    const orders = orderService.list({ merchantId: merchant.id, pageSize: 9999 }).rows;
    const today = new Date().setHours(0, 0, 0, 0);
    const t: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const start = today - i * 86400000;
      const end = start + 86400000;
      const dayAmt = orders
        .filter((o) => o.createdAt >= start && o.createdAt < end && ["paid", "shipped", "closed"].includes(o.status))
        .reduce((s, o) => s + o.amount, 0);
      const d = new Date(start);
      t.push({ label: `${d.getMonth() + 1}/${d.getDate()}`, value: +dayAmt.toFixed(2) });
    }
    setTrend(t);

    // 待办
    const pendingShip = orderService.list({ merchantId: merchant.id, status: "paid", pageSize: 9999 }).total;
    const lowStock = productService.byMerchant(merchant.id).filter((p) => p.stock < 10).length;
    setTodos({
      pendingShip,
      lowStock,
      pendingWithdraw: financeService.pendingCount(),
    });
  }, [merchant?.id]);

  const quickLinks = useMemo(() => [
    { label: "商品管理", desc: "维护在售商品", to: "/merchant/products", icon: Package },
    { label: "订单处理", desc: "查看与发货", to: "/merchant/orders", icon: ShoppingCart },
    { label: "申请提现", desc: "钱包提现", to: "/merchant/finance/withdraw", icon: Banknote },
    { label: "导入卡密", desc: "补充库存", to: "/merchant/cards/import", icon: Package },
  ], []);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="工作台"
        subtitle={`${merchant.name} · 欢迎回来,今日数据一览`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="今日订单" value={stats.todayOrders} hint="今日新增订单数" icon={<ShoppingCart size={20} />} tone="brand" />
        <StatCard title="今日销售额" value={money(stats.todayAmount)} hint="已支付订单金额" icon={<TrendingUp size={20} />} tone="success" />
        <StatCard title="可用余额" value={money(wallet.available)} hint="可申请提现" icon={<Wallet size={20} />} tone="gold" />
        <StatCard title="累计销量" value={compact(merchant.totalSales)} hint="历史总销量" icon={<Package size={20} />} tone="warning" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-5">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-base">近 7 日销售额趋势</h3>
            <span className="text-xs text-ink-400">单位:元</span>
          </div>
          <LineChart data={trend} height={240} />
        </div>

        <div className="card p-5">
          <h3 className="section-title text-base mb-4">待办事项</h3>
          <div className="space-y-3">
            <TodoItem icon={Clock} label="待发货订单" value={todos.pendingShip} to="/merchant/orders" tone="text-warning" />
            <TodoItem icon={AlertTriangle} label="低库存商品" value={todos.lowStock} to="/merchant/products" tone="text-danger" />
            <TodoItem icon={Banknote} label="待审核提现" value={todos.pendingWithdraw} to="/merchant/finance/withdraw/records" tone="text-info" />
          </div>
        </div>
      </div>

      <div className="card p-5 mt-5">
        <h3 className="section-title text-base mb-4">快捷入口</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickLinks.map((q) => (
            <Link key={q.to} to={q.to} className="border border-ink-200 rounded-md p-4 hover:border-brand-300 hover:bg-brand-50/40 transition-colors group">
              <div className="flex items-center justify-between">
                <q.icon size={20} className="text-brand-500" />
                <ArrowRight size={14} className="text-ink-300 group-hover:text-brand-500" />
              </div>
              <div className="mt-2 text-sm font-medium text-ink-800">{q.label}</div>
              <div className="text-xs text-ink-400 mt-0.5">{q.desc}</div>
            </Link>
          ))}
        </div>
      </div>

      <p className="text-xs text-ink-400 mt-4">提示:数据每分钟自动刷新,如需即时同步请刷新页面</p>
    </div>
  );
}

function TodoItem({ icon: Icon, label, value, to, tone }: { icon: typeof Clock; label: string; value: number; to: string; tone: string }) {
  return (
    <Link to={to} className="flex items-center justify-between p-3 rounded border border-ink-100 hover:border-brand-200 hover:bg-brand-50/30 transition-colors">
      <div className="flex items-center gap-2.5">
        <Icon size={16} className={tone} />
        <span className="text-sm text-ink-700">{label}</span>
      </div>
      <span className="font-mono text-sm font-semibold text-ink-900 tabular">{value}</span>
    </Link>
  );
}
