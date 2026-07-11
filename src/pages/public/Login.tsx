import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Store, Eye, EyeOff, Lock, User as UserIcon, ShieldCheck, Zap, Wallet, ArrowRight, Info } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useToast } from "../../components/ui/Toast";
import { adminService } from "../../services/admin";

const ADMIN_ACCOUNTS = ["admin", "finance", "audit"];

export function Login() {
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const from = search.get("from") || "/";
  const { loginAsUser, loginAsAdmin } = useAuthStore();
  const toast = useToast();

  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !password) {
      toast.error("请输入账号和密码");
      return;
    }
    setLoading(true);
    try {
      if (ADMIN_ACCOUNTS.includes(account)) {
        await loginAsAdmin(account, password);
        toast.success("管理员登录成功");
        navigate("/admin");
      } else {
        await loginAsUser(account, password);
        toast.success("登录成功");
        navigate(from);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "登录失败,请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-canvas">
      {/* 左侧品牌区 */}
      <div className="hidden md:flex flex-col justify-between bg-brand-800 text-white p-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 70% 60%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-gold-400 rounded flex items-center justify-center">
              <Store size={22} className="text-brand-900" strokeWidth={2} />
            </div>
            <div>
              <div className="font-serif text-xl font-bold leading-none">卡策云商</div>
              <div className="text-[10px] text-brand-200 tracking-wider mt-0.5">CARDHUB ENTERPRISE</div>
            </div>
          </Link>
        </div>

        <div className="relative">
          <h1 className="font-serif text-3xl font-bold leading-tight mb-3">
            企业级数字商品
            <br />
            <span className="text-gold-300">发卡交易平台</span>
          </h1>
          <p className="text-sm text-brand-100 leading-relaxed mb-8 max-w-md">
            商户零代码开店,自动发卡即时交付,易支付收款,双轨提现,113 项管理功能支撑高效运营。
          </p>
          <div className="space-y-3">
            {[
              { icon: Zap, title: "自动发卡", desc: "支付成功即时分配卡密,7×24 无人值守" },
              { icon: ShieldCheck, title: "风控保障", desc: "多维度反欺诈规则,守护每笔交易" },
              { icon: Wallet, title: "双轨提现", desc: "免审额度自动到账,超额人工风控" },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded bg-white/10 flex items-center justify-center shrink-0">
                  <f.icon size={18} className="text-gold-300" />
                </div>
                <div>
                  <div className="font-medium text-sm">{f.title}</div>
                  <div className="text-xs text-brand-200">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-xs text-brand-300">
          © {new Date().getFullYear()} 卡策云商 CardHub · {adminService.config().icp}
        </div>
      </div>

      {/* 右侧登录表单 */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <div className="md:hidden flex items-center gap-2 mb-6">
            <div className="w-9 h-9 bg-brand-800 rounded flex items-center justify-center">
              <Store size={18} className="text-gold-400" />
            </div>
            <span className="font-serif text-lg font-bold text-ink-900">卡策云商</span>
          </div>

          <h2 className="font-serif text-2xl font-bold text-ink-900 mb-1">欢迎登录</h2>
          <p className="text-sm text-ink-500 mb-6">登录账号以继续使用平台服务</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">账号</label>
              <div className="relative">
                <UserIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  className="input pl-9"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="邮箱 / 手机号 / 管理员账号"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="label">密码</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  className="input pl-9 pr-9"
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入登录密码"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer text-ink-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-ink-300"
                />
                记住我
              </label>
              <Link to="/forgot" className="link">忘记密码?</Link>
            </div>

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "登录中..." : "登录"} <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-center text-xs text-ink-500 mt-4">
            还没有账号?
            <Link to="/register" className="link ml-1">立即注册</Link>
            <span className="mx-2 text-ink-300">|</span>
            <Link to="/onboarding" className="link">商户入驻</Link>
          </div>

          {/* 演示账号提示 */}
          <div className="mt-6 rounded-md border border-info/20 bg-info/5 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-info mb-2">
              <Info size={13} /> 演示账号(可直接登录体验)
            </div>
            <ul className="text-xs text-ink-600 space-y-1 font-mono">
              <li>admin / admin123 <span className="text-ink-400 font-sans">(管理员)</span></li>
              <li>merchant / merchant123 <span className="text-ink-400 font-sans">(商户)</span></li>
              <li>user / user123 <span className="text-ink-400 font-sans">(买家)</span></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
