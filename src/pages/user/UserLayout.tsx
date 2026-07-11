import { NavLink, Outlet, useLocation, Navigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, Heart, MessageSquare, UserCog } from "lucide-react";
import { useAuthStore } from "../../store/authStore";

const nav = [
  { to: "/user", label: "用户中心", icon: LayoutDashboard, end: true },
  { to: "/user/orders", label: "购买记录", icon: ShoppingBag, end: false },
  { to: "/user/favorites", label: "收藏夹", icon: Heart, end: false },
  { to: "/user/messages", label: "消息中心", icon: MessageSquare, end: false },
  { to: "/user/profile", label: "个人资料", icon: UserCog, end: false },
];

export function UserLayout() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) {
    return <Navigate to={`/login?from=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return (
    <div className="container max-w-7xl py-6">
      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className="w-60 shrink-0">
          <div className="card p-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-md bg-brand-800 text-white flex items-center justify-center font-serif font-bold text-lg shrink-0">
                {user.nickname.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-ink-800 truncate">{user.nickname}</div>
                <div className="text-xs text-ink-400 truncate">{user.account}</div>
              </div>
            </div>
          </div>
          <nav className="card p-2 space-y-0.5">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-brand-50 text-brand-700 font-medium"
                      : "text-ink-600 hover:bg-ink-100 hover:text-ink-800"
                  }`
                }
              >
                <n.icon size={16} />
                {n.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
