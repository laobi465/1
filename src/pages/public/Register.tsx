import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Store, Eye, EyeOff, Lock, User as UserIcon, Mail, ShieldCheck, Zap, Wallet, ArrowRight, CheckCircle2, Ban } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useToast } from "../../components/ui/Toast";
import { adminService } from "../../services/admin";

export function Register() {
  const navigate = useNavigate();
  const { registerAsUser } = useAuthStore();
  const toast = useToast();
  const config = adminService.config();

  const [account, setAccount] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);

  if (config.registerEnabled === false) {
    return (
      <div className="min-h-screen grid md:grid-cols-2 bg-canvas">
        <BrandPanel />
        <div className="flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-sm text-center">
            <div className="w-14 h-14 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-4">
              <Ban size={28} className="text-warning" />
            </div>
            <h2 className="font-serif text-xl font-bold text-ink-900 mb-2">注册通道暂未开放</h2>
            <p className="text-sm text-ink-500 mb-6">
              平台当前已关闭新用户注册,如需账号请联系客服或使用演示账号登录体验。
            </p>
            <div className="flex gap-2 justify-center">
              <Link to="/login" className="btn-primary">前往登录</Link>
              <Link to="/" className="btn-ghost">返回首页</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !password) {
      toast.error("请填写账号和密码");
      return;
    }
    if (password.length < 6) {
      toast.error("密码长度至少 6 位");
      return;
    }
    if (password !== confirm) {
      toast.error("两次输入的密码不一致");
      return;
    }
    if (!agree) {
      toast.error("请先阅读并同意用户服务协议");
      return;
    }
    setLoading(true);
    try {
      await registerAsUser(account, password, nickname || undefined);
      toast.success("注册成功,欢迎加入卡策云商");
      navigate("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "注册失败,请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-canvas">
      <BrandPanel />
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <h2 className="font-serif text-2xl font-bold text-ink-900 mb-1">注册新账号</h2>
          <p className="text-sm text-ink-500 mb-6">创建账号开启数字商品交易之旅</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">账号 <span className="text-danger">*</span></label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  className="input pl-9"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="邮箱或手机号"
                />
              </div>
            </div>

            <div>
              <label className="label">昵称</label>
              <div className="relative">
                <UserIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  className="input pl-9"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="选填,默认根据账号生成"
                />
              </div>
            </div>

            <div>
              <label className="label">密码 <span className="text-danger">*</span></label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  className="input pl-9 pr-9"
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少 6 位"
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

            <div>
              <label className="label">确认密码 <span className="text-danger">*</span></label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  className="input pl-9"
                  type={showPwd ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="再次输入密码"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs text-ink-600 cursor-pointer">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="rounded border-ink-300 mt-0.5"
              />
              <span>
                我已阅读并同意
                <Link to="/docs/agreement" className="link mx-0.5">《用户服务协议》</Link>
                与
                <Link to="/docs/privacy" className="link mx-0.5">《隐私政策》</Link>
              </span>
            </label>

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "注册中..." : "立即注册"} <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-center text-xs text-ink-500 mt-4">
            已有账号?
            <Link to="/login" className="link ml-1">立即登录</Link>
            <span className="mx-2 text-ink-300">|</span>
            <Link to="/onboarding" className="link">申请商户入驻</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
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
          让数字商品交易
          <br />
          <span className="text-gold-300">安全、自动、可信赖</span>
        </h1>
        <p className="text-sm text-brand-100 leading-relaxed mb-8 max-w-md">
          注册账号即可购买商品、查询订单、收藏心仪商品;也可申请成为商户,开启自动发卡生意。
        </p>
        <div className="space-y-3">
          {[
            { icon: CheckCircle2, title: "极速购买", desc: "下单即支付,自动发卡即时交付" },
            { icon: Zap, title: "自动发卡", desc: "卡密加密存储,脱敏展示更安全" },
            { icon: ShieldCheck, title: "资金托管", desc: "款项先入平台,确认交付后结算" },
            { icon: Wallet, title: "订单可查", desc: "凭订单号与联系方式随时查询" },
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
        © {new Date().getFullYear()} 卡策云商 CardHub · 企业级发卡中台
      </div>
    </div>
  );
}
