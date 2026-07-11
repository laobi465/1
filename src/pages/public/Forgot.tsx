import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Store, Eye, EyeOff, Lock, User as UserIcon, Mail, KeyRound, ArrowRight, ShieldCheck } from "lucide-react";
import { useToast } from "../../components/ui/Toast";

export function Forgot() {
  const navigate = useNavigate();
  const toast = useToast();

  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendCode = () => {
    if (!account) {
      toast.error("请先输入账号");
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSent(true);
      toast.success("验证码已发送至该账号绑定的邮箱/手机");
    }, 800);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !password || !code) {
      toast.error("请填写完整信息");
      return;
    }
    if (password.length < 6) {
      toast.error("密码长度至少 6 位");
      return;
    }
    if (!sent) {
      toast.error("请先获取验证码");
      return;
    }
    setResetting(true);
    setTimeout(() => {
      setResetting(false);
      toast.success("密码重置成功,请使用新密码登录");
      navigate("/login");
    }, 800);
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
          <ShieldCheck size={40} className="text-gold-300 mb-4" />
          <h1 className="font-serif text-3xl font-bold leading-tight mb-3">找回登录密码</h1>
          <p className="text-sm text-brand-100 leading-relaxed max-w-md">
            通过账号绑定的邮箱或手机号验证身份后,即可设置新的登录密码。如遇异常请联系平台客服协助处理。
          </p>
        </div>

        <div className="relative text-xs text-brand-300">
          © {new Date().getFullYear()} 卡策云商 CardHub · 企业级发卡中台
        </div>
      </div>

      {/* 右侧表单 */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <div className="md:hidden flex items-center gap-2 mb-6">
            <div className="w-9 h-9 bg-brand-800 rounded flex items-center justify-center">
              <Store size={18} className="text-gold-400" />
            </div>
            <span className="font-serif text-lg font-bold text-ink-900">卡策云商</span>
          </div>

          <h2 className="font-serif text-2xl font-bold text-ink-900 mb-1">重置密码</h2>
          <p className="text-sm text-ink-500 mb-6">验证身份后即可设置新密码</p>

          <form onSubmit={handleReset} className="space-y-4">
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
              <label className="label">验证码 <span className="text-danger">*</span></label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input
                    className="input pl-9"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="请输入验证码"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSendCode}
                  className="btn-secondary shrink-0"
                  disabled={sending || sent}
                >
                  {sending ? "发送中..." : sent ? "已发送" : "发送验证码"}
                </button>
              </div>
            </div>

            <div>
              <label className="label">新密码 <span className="text-danger">*</span></label>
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

            <button type="submit" className="btn-primary w-full" disabled={resetting}>
              {resetting ? "提交中..." : "设置新密码"} <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-center text-xs text-ink-500 mt-4">
            想起密码了?
            <Link to="/login" className="link ml-1">返回登录</Link>
          </div>

          <div className="mt-6 rounded-md border border-ink-200 bg-ink-50/60 p-3 text-xs text-ink-500 flex items-start gap-2">
            <UserIcon size={14} className="text-ink-400 mt-0.5 shrink-0" />
            <span>本页面为演示环境,验证码为模拟发送,输入任意验证码即可重置。</span>
          </div>
        </div>
      </div>
    </div>
  );
}
