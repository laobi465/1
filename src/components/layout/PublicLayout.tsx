import { Link, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import { ShoppingCart, Search, Menu, X, Store, Trophy, LayoutGrid, FileText, User as UserIcon, LogOut, ChevronDown } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { adminService } from "../../services/admin";

export function PublicLayout() {
  const { user, merchant, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const config = adminService.config();

  const navLinks = [
    { to: "/", label: "首页" },
    { to: "/rankings", label: "售出排名", icon: Trophy },
    { to: "/categories", label: "商品分类", icon: LayoutGrid },
    { to: "/query", label: "订单查询" },
    { to: "/docs/help", label: "帮助文档", icon: FileText },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <header className="sticky top-0 z-40 bg-brand-800 text-white border-b border-brand-900">
        <div className="container max-w-7xl">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 bg-gold-400 rounded flex items-center justify-center">
                <Store size={20} className="text-brand-900" strokeWidth={2} />
              </div>
              <div>
                <div className="font-serif text-lg font-bold leading-none">{config.siteName?.split(" ")[0] || "卡策云商"}</div>
                <div className="text-[10px] text-brand-200 tracking-wider mt-0.5">CARDHUB ENTERPRISE</div>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`px-3 py-2 text-sm rounded transition-colors ${
                    location.pathname === l.to ? "bg-brand-600 text-white" : "text-brand-100 hover:bg-brand-700"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <Link to="/onboarding" className="hidden md:inline-flex btn-gold btn-sm">
                <Store size={14} /> 商户入驻
              </Link>
              {user ? (
                <div className="relative group">
                  <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-sm hover:bg-brand-700">
                    <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-xs font-medium">
                      {user.nickname.slice(0, 1)}
                    </div>
                    <ChevronDown size={14} />
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-48 card py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="px-3 py-2 border-b border-ink-100">
                      <p className="text-sm font-medium text-ink-800">{user.nickname}</p>
                      <p className="text-xs text-ink-400">{user.account}</p>
                    </div>
                    <Link to="/user" className="flex items-center gap-2 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50">
                      <UserIcon size={14} /> 用户中心
                    </Link>
                    {merchant && (
                      <Link to="/merchant" className="flex items-center gap-2 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50">
                        <Store size={14} /> 商户后台
                      </Link>
                    )}
                    {user.role === "merchant" && !merchant && (
                      <Link to="/onboarding" className="flex items-center gap-2 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50">
                        <Store size={14} /> 商户入驻
                      </Link>
                    )}
                    <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-danger/5">
                      <LogOut size={14} /> 退出登录
                    </button>
                  </div>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-1">
                  <Link to="/login" className="btn-ghost btn-sm text-brand-100 hover:bg-brand-700">登录</Link>
                  <Link to="/register" className="btn-secondary btn-sm bg-white/10 border-white/20 text-white hover:bg-white/20">注册</Link>
                </div>
              )}
              <button className="md:hidden text-brand-100" onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="md:hidden pb-3 flex flex-col gap-1">
              {navLinks.map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className="px-3 py-2 text-sm text-brand-100 hover:bg-brand-700 rounded">
                  {l.label}
                </Link>
              ))}
              <Link to="/onboarding" onClick={() => setMenuOpen(false)} className="px-3 py-2 text-sm text-gold-300">商户入驻</Link>
              {!user && (
                <div className="flex gap-2 px-3 pt-1">
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary btn-sm flex-1">登录</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary btn-sm flex-1">注册</Link>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}

function PublicFooter() {
  const config = adminService.config();
  return (
    <footer className="bg-brand-900 text-brand-200 mt-12">
      <div className="container max-w-7xl py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-gold-400 rounded flex items-center justify-center">
                <Store size={16} className="text-brand-900" />
              </div>
              <span className="font-serif text-lg font-bold text-white">{config.siteName?.split(" ")[0]}</span>
            </div>
            <p className="text-xs text-brand-300 leading-relaxed max-w-md">{config.description}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-white mb-3">平台</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/rankings" className="hover:text-white">售出排名</Link></li>
              <li><Link to="/categories" className="hover:text-white">商品分类</Link></li>
              <li><Link to="/onboarding" className="hover:text-white">商户入驻</Link></li>
              <li><Link to="/query" className="hover:text-white">订单查询</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium text-white mb-3">支持</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/docs/help" className="hover:text-white">购物帮助</Link></li>
              <li><Link to="/docs/merchant-guide" className="hover:text-white">商户指南</Link></li>
              <li><Link to="/docs/agreement" className="hover:text-white">服务协议</Link></li>
              <li><Link to="/docs/privacy" className="hover:text-white">隐私政策</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-brand-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-brand-400">
          <p>© {new Date().getFullYear()} {config.siteName}. 保留所有权利。{config.icp}</p>
          <p>客服:{config.customerService}</p>
        </div>
      </div>
    </footer>
  );
}
