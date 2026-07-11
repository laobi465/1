import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, KeyRound, AlertTriangle, Lock, Smartphone, History } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { authService } from "../../services/auth";
import { fmtDate, fromNow } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field } from "../../components/ui/Form";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { useToast } from "../../components/ui/Toast";

export function MerchantAccountSecurity() {
  const { merchant, user, refreshUser } = useAuthStore();
  const toast = useToast();
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [twoFA, setTwoFA] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!merchant || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const logs = authService.loginLogs().filter((l) => l.account === user.account).slice(0, 8);

  const onChangePwd = () => {
    if (oldPwd !== user.password) { toast.error("原密码不正确"); return; }
    if (newPwd.length < 6) { toast.error("新密码至少 6 位"); return; }
    if (newPwd !== confirmPwd) { toast.error("两次密码输入不一致"); return; }
    setSaving(true);
    try {
      authService.setCurrent({ ...user, password: newPwd });
      refreshUser();
      toast.success("密码修改成功");
      setOldPwd(""); setNewPwd(""); setConfirmPwd("");
    } finally {
      setSaving(false);
    }
  };

  const onToggle2FA = () => {
    setTwoFA(!twoFA);
    toast.info(twoFA ? "已关闭两步验证" : "已开启两步验证(模拟)");
  };

  return (
    <div>
      <PageHeader
        title="安全设置"
        subtitle="密码、两步验证与登录日志"
        breadcrumb={<Link to="/merchant/account" className="link">基本信息</Link>}
      />

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound size={18} className="text-brand-500" />
            <h3 className="section-title text-base">修改密码</h3>
          </div>
          <div className="space-y-4">
            <Field label="原密码" required>
              <input type="password" className="input" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} placeholder="请输入原密码" />
            </Field>
            <Field label="新密码" required hint="至少 6 位字符">
              <input type="password" className="input" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="请输入新密码" />
            </Field>
            <Field label="确认新密码" required>
              <input type="password" className="input" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="请再次输入新密码" />
            </Field>
            <button className="btn-primary" disabled={saving} onClick={onChangePwd}>
              <Lock size={14} /> {saving ? "提交中..." : "确认修改"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck size={18} className="text-brand-500" />
              <h3 className="section-title text-base">两步验证</h3>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-2.5">
                <Smartphone size={18} className="text-ink-400 mt-0.5" />
                <div>
                  <div className="text-sm text-ink-700">两步验证(2FA)</div>
                  <div className="text-xs text-ink-400 mt-0.5">{twoFA ? "已开启,登录需二次验证" : "未开启,建议开启以增强安全"}</div>
                </div>
              </div>
              <button
                onClick={onToggle2FA}
                className={`relative w-11 h-6 rounded-full transition-colors ${twoFA ? "bg-success" : "bg-ink-200"}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${twoFA ? "translate-x-5" : ""}`} />
              </button>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <History size={18} className="text-brand-500" />
              <h3 className="section-title text-base">最近登录</h3>
            </div>
            {logs.length === 0 ? (
              <div className="py-6 text-center text-sm text-ink-400">暂无登录记录</div>
            ) : (
              <div className="space-y-2.5">
                {logs.map((l) => (
                  <div key={l.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={l.success ? "active" : "banned"} />
                      <span className="text-ink-600 text-xs font-mono">{l.ip}</span>
                    </div>
                    <span className="text-xs text-ink-400" title={fmtDate(l.createdAt)}>{fromNow(l.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3">
              <Badge tone="neutral">UA</Badge>
              <span className="text-xs text-ink-400 ml-2">登录设备信息已记录</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
