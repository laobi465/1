import { Link } from "react-router-dom";
import { ShoppingCart, Heart, ArrowRight, Package, Wallet, ChevronRight, MessageSquare, UserCog } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { orderService } from "../../services/order";
import { storage } from "../../services/storage";
import { money, fmtDate } from "../../lib/format";
import { StatusBadge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";

export function UserHome() {
  const user = useAuthStore((s) => s.user)!;
  const ordersPage = orderService.list({ userId: user.id, pageSize: 5 });
  const orderCount = orderService.list({ userId: user.id, pageSize: 1 }).total;
  const favCount = storage.get<string[]>("favs", []).length;

  const stats = [
    { label: "订单数", value: orderCount, icon: ShoppingCart, to: "/user/orders" },
    { label: "收藏数", value: favCount, icon: Heart, to: "/user/favorites" },
    { label: "账户余额", value: money(user.balance), icon: Wallet, to: "/user/profile" },
  ];

  const quickLinks = [
    { label: "购买记录", to: "/user/orders", icon: ShoppingCart },
    { label: "我的收藏", to: "/user/favorites", icon: Heart },
    { label: "消息中心", to: "/user/messages", icon: MessageSquare },
    { label: "个人资料", to: "/user/profile", icon: UserCog },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome */}
      <div className="card p-6 bg-gradient-to-r from-brand-800 to-brand-700 text-white border-0">
        <h1 className="font-serif text-xl font-bold">欢迎回来,{user.nickname}</h1>
        <p className="text-brand-100 text-sm mt-1">在这里管理您的订单、收藏与个人资料。</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="card card-hover p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-ink-500">{s.label}</p>
                <p className="mt-2 font-mono text-2xl text-ink-900 font-semibold tabular">{s.value}</p>
              </div>
              <s.icon size={22} className="text-brand-300" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">最近订单</h2>
          <Link to="/user/orders" className="link text-xs inline-flex items-center gap-0.5">
            全部 <ArrowRight size={12} />
          </Link>
        </div>
        {ordersPage.rows.length === 0 ? (
          <EmptyState
            icon={<Package size={40} strokeWidth={1.2} />}
            title="暂无订单"
            hint="去店铺选购心仪商品"
            action={<Link to="/categories" className="btn-primary btn-sm">去逛逛</Link>}
          />
        ) : (
          <div className="space-y-1">
            {ordersPage.rows.map((o) => (
              <Link
                key={o.id}
                to={`/user/orders/${o.id}`}
                className="flex items-center justify-between py-2.5 border-b border-ink-100 last:border-0 hover:bg-ink-50/60 -mx-2 px-2 rounded"
              >
                <div className="min-w-0">
                  <div className="text-sm text-ink-800 truncate">{o.items.map((it) => it.name).join("、")}</div>
                  <div className="text-xs text-ink-400 font-mono mt-0.5">
                    {o.orderNo} · {fmtDate(o.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-brand-600 font-medium">{money(o.amount)}</span>
                  <StatusBadge status={o.status} />
                  <ChevronRight size={14} className="text-ink-300" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickLinks.map((q) => (
          <Link key={q.label} to={q.to} className="card card-hover p-4 flex items-center gap-3">
            <q.icon size={18} className="text-brand-600" />
            <span className="text-sm text-ink-700">{q.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
