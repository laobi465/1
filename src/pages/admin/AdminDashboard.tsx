import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet, ShoppingCart, Store, Package, TrendingUp, AlertCircle,
  ArrowRight, Trophy, Crown, Medal, Award,
} from "lucide-react";
import { adminService } from "../../services/admin";
import { merchantService } from "../../services/merchant";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { LineChart, BarChart } from "../../components/ui/Chart";
import { Badge } from "../../components/ui/Badge";
import { money, num, compact, fmtDate } from "../../lib/format";

export function AdminDashboard() {
  const [period] = useState<"week" | "month">("month");
  const dashboard = adminService.dashboard();
  const rankings = merchantService.rankings(period).slice(0, 5);
  const pendingTotal = dashboard.pendingMerchants + dashboard.pendingWithdraws + dashboard.pendingProducts;

  const todos = [
    { label: "待审核商户", value: dashboard.pendingMerchants, link: "/admin/merchants/audit", tone: "warning" as const, icon: Store },
    { label: "待审核提现", value: dashboard.pendingWithdraws, link: "/admin/finance/withdraw", tone: "danger" as const, icon: Wallet },
    { label: "待审核商品", value: dashboard.pendingProducts, link: "/admin/products/audit", tone: "info" as const, icon: Package },
  ];

  const rankIcon = (i: number) =>
    i === 0 ? <Crown size={16} className="text-gold-500" /> : i === 1 ? <Medal size={16} className="text-ink-400" /> : i === 2 ? <Award size={16} className="text-gold-700" /> : null;

  return (
    <div>
      <PageHeader
        title="数据概览"
        subtitle="管理控制台 · 工作台"
        actions={<Badge tone="success">实时数据</Badge>}
      />

      {/* 第一行核心指标 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="累计交易额" value={money(dashboard.totalAmount)} hint="已支付订单累计" icon={<Wallet size={22} />} tone="brand" trend={{ value: compact(dashboard.todayAmount) + " 今日", up: true }} />
        <StatCard title="累计订单" value={num(dashboard.totalOrders)} hint="已支付订单数" icon={<ShoppingCart size={22} />} tone="brand" />
        <StatCard title="平台商户" value={num(dashboard.totalMerchants)} hint="已通过审核" icon={<Store size={22} />} tone="gold" />
        <StatCard title="在售商品" value={num(dashboard.totalProducts)} hint="上架中商品" icon={<Package size={22} />} tone="success" />
      </div>

      {/* 第二行今日指标 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        <StatCard title="今日交易额" value={money(dashboard.todayAmount)} hint="今日已支付" icon={<TrendingUp size={22} />} tone="brand" />
        <StatCard title="今日订单" value={num(dashboard.todayOrders)} hint="今日下单数" icon={<ShoppingCart size={22} />} tone="brand" />
        <StatCard title="平台手续费收入" value={money(dashboard.platformFee)} hint="已支付订单抽成" icon={<Wallet size={22} />} tone="gold" />
        <StatCard title="待处理事项" value={num(pendingTotal)} hint="商户/提现/商品合计" icon={<AlertCircle size={22} />} tone="warning" />
      </div>

      {/* 趋势图 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title text-base">7 日交易额趋势</h3>
            <Badge tone="brand">金额(元)</Badge>
          </div>
          <LineChart data={dashboard.amountTrend.map((d) => ({ label: d.date, value: d.value }))} height={220} color="#1E5AA8" />
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title text-base">7 日订单量趋势</h3>
            <Badge tone="success">订单(笔)</Badge>
          </div>
          <BarChart data={dashboard.orderTrend.map((d) => ({ label: d.date, value: d.value }))} height={220} color="#16a34a" valueFormatter={(v) => num(v)} />
        </div>
      </div>

      {/* 待办 + 排行榜 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* 待办 */}
        <div className="card p-5">
          <h3 className="section-title text-base mb-4">待办事项</h3>
          <div className="space-y-3">
            {todos.map((t) => (
              <Link key={t.label} to={t.link} className="flex items-center justify-between p-3 rounded border border-ink-200 hover:border-brand-300 hover:bg-brand-50/40 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded bg-ink-50 flex items-center justify-center text-ink-500">
                    <t.icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-ink-700 font-medium">{t.label}</p>
                    <p className="text-xs text-ink-400">点击前往处理</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg font-semibold text-ink-900 tabular">{t.value}</span>
                  <ArrowRight size={16} className="text-ink-300 group-hover:text-brand-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-ink-100">
            <Link to="/admin/todo" className="link text-xs">查看全部待办 →</Link>
          </div>
        </div>

        {/* Top 5 商户排行 */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-base">本月商户销售排行 Top 5</h3>
            <Badge tone="gold"><Trophy size={12} /> 月榜</Badge>
          </div>
          {rankings.length === 0 ? (
            <div className="py-10 text-center text-sm text-ink-400">暂无排行数据</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th className="w-16">排名</th>
                    <th>商户</th>
                    <th>类型</th>
                    <th className="text-right">销量</th>
                    <th className="text-right">成交额</th>
                    <th className="text-right">评分</th>
                  </tr>
                </thead>
                <tbody>
                  {rankings.map((r) => (
                    <tr key={r.merchant.id}>
                      <td>
                        <div className="flex items-center gap-1.5">
                          {rankIcon(r.rank - 1)}
                          <span className="font-mono font-semibold text-ink-800 tabular">No.{r.rank}</span>
                        </div>
                      </td>
                      <td>
                        <Link to={`/admin/merchants/${r.merchant.id}`} className="link font-medium">{r.merchant.name}</Link>
                        <p className="text-xs text-ink-400 font-mono">{r.merchant.code}</p>
                      </td>
                      <td>
                        <Badge tone={r.merchant.type === "enterprise" ? "brand" : "neutral"}>
                          {r.merchant.type === "enterprise" ? "企业" : "个人"}
                        </Badge>
                      </td>
                      <td className="text-right font-mono tabular">{num(r.sales)}</td>
                      <td className="text-right font-mono text-ink-900 font-semibold tabular">{money(r.amount)}</td>
                      <td className="text-right font-mono tabular">{r.rating.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-3 text-xs text-ink-400">数据更新于 {fmtDate(Date.now())}</div>
        </div>
      </div>
    </div>
  );
}
