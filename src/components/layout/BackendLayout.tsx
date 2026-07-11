import { useState, type ReactNode } from "react";
import { Link, Outlet, useLocation, useNavigate, Navigate } from "react-router-dom";
import { ChevronDown, ChevronRight, LogOut, Menu, Bell, Search, ExternalLink } from "lucide-react";
import type { NavGroup } from "../../config/adminNav";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../store/authStore";
import { VersionChecker } from "../common/VersionChecker";

interface BackendLayoutProps {
  groups: NavGroup[];
  brand: string;
  brandEn: string;
  accent?: "gold" | "brand";
  homePath: string;
  publicPath?: string;
  publicLabel?: string;
  requireRole: "merchant" | "admin";
  profileName: string;
  profileAccount: string;
  profileSub?: string;
  bannerTone?: string; // 顶部色条标识
}

export function BackendLayout(props: BackendLayoutProps) {
  const { groups, brand, brandEn, homePath, publicPath, publicLabel, requireRole, profileName, profileAccount, profileSub, bannerTone } = props;
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    // 默认展开当前路径所在组
    const init: Record<string, boolean> = {};
    groups.forEach((g) => {
      if (g.items.some((it) => location.pathname === it.path || (it.path !== homePath && location.pathname.startsWith(it.path)))) {
        init[g.key] = true;
      }
    });
    return init;
  });

  const isActive = (path: string) => {
    if (path === homePath) return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* 侧边栏 */}
      <aside className={cn("fixed inset-y-0 left-0 z-40 bg-brand-800 flex flex-col transition-all duration-200", collapsed ? "w-16" : "w-60")}>
        <Link to={homePath} className="flex items-center gap-2.5 h-16 px-4 border-b border-brand-900 shrink-0">
          <div className="w-8 h-8 bg-gold-400 rounded flex items-center justify-center shrink-0">
            <span className="font-serif font-bold text-brand-900 text-sm">{brand.slice(0, 1)}</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-serif text-sm font-bold text-white truncate">{brand}</div>
              <div className="text-[9px] text-brand-300 tracking-wider">{brandEn}</div>
            </div>
          )}
        </Link>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {groups.map((g) => {
            const open = openGroups[g.key];
            const hasActive = g.items.some((it) => isActive(it.path));
            return (
              <div key={g.key}>
                <button
                  onClick={() => !collapsed && setOpenGroups((s) => ({ ...s, [g.key]: !s[g.key] }))}
                  className={cn("w-full nav-item", hasActive && !collapsed && "text-white")}
                  title={g.label}
                >
                  <g.icon size={16} className="shrink-0" />
                  {!collapsed && <span className="flex-1 text-left truncate">{g.label}</span>}
                  {!collapsed && (open ? <ChevronDown size={14} className="text-brand-400" /> : <ChevronRight size={14} className="text-brand-400" />)}
                </button>
                {!collapsed && open && (
                  <div className="ml-4 pl-3 border-l border-brand-700 space-y-0.5 my-0.5">
                    {g.items.map((it) => (
                      <Link
                        key={it.path}
                        to={it.path}
                        className={cn("nav-item text-xs py-1.5", isActive(it.path) && "nav-item-active")}
                        title={it.label}
                      >
                        <it.icon size={14} className="shrink-0" />
                        <span className="truncate">{it.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {!collapsed && publicPath && (
          <div className="p-2 border-t border-brand-900">
            <Link to={publicPath} className="nav-item text-xs">
              <ExternalLink size={14} /> {publicLabel || "返回前台"}
            </Link>
          </div>
        )}
      </aside>

      {/* 主区 */}
      <div className={cn("flex-1 flex flex-col min-w-0 transition-all duration-200", collapsed ? "ml-16" : "ml-60")}>
        {/* 顶部栏 */}
        <header className="sticky top-0 z-30 bg-white border-b border-ink-200 h-16 flex items-center justify-between px-5 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed(!collapsed)} className="text-ink-500 hover:text-ink-800 p-1.5 rounded hover:bg-ink-100">
              <Menu size={18} />
            </button>
            {bannerTone && <div className={cn("h-5 w-1 rounded", bannerTone)} />}
            <div className="hidden md:flex items-center gap-2 text-xs text-ink-400">
              <span>{requireRole === "admin" ? "管理控制台" : "商户控制台"}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <VersionChecker />
            <div className="h-5 w-px bg-ink-200 mx-1" />
            <button className="text-ink-400 hover:text-ink-700 p-1.5 rounded hover:bg-ink-100 relative">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-danger rounded-full" />
            </button>
            <div className="h-5 w-px bg-ink-200 mx-1" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs font-medium">
                {profileName.slice(0, 1)}
              </div>
              <div className="hidden md:block">
                <div className="text-xs font-medium text-ink-800">{profileName}</div>
                <div className="text-[10px] text-ink-400">{profileSub || profileAccount}</div>
              </div>
              <button onClick={onLogout} className="text-ink-400 hover:text-danger p-1.5 rounded hover:bg-danger/5" title="退出登录">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* 内容 */}
        <main className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** 路由守卫 */
export function RequireAuth({ role, children }: { role: "merchant" | "admin"; children: ReactNode }) {
  const { user, admin, merchant } = useAuthStore();
  if (role === "admin") {
    if (!admin) return <Navigate to="/login?from=/admin" replace />;
    return <>{children}</>;
  }
  // merchant
  if (!user || (user.role !== "merchant" && user.role !== "admin")) return <Navigate to="/login?from=/merchant" replace />;
  if (!merchant) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}
