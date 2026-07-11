import { useState } from "react";
import { ShieldCheck, UserCog } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { authService } from "../../services/auth";
import { fmtDate } from "../../lib/format";
import { Badge } from "../../components/ui/Badge";
import { useToast } from "../../components/ui/Toast";
import type { Role } from "../../types";

export function UserProfile() {
  const user = useAuthStore((s) => s.user)!;
  const refreshUser = useAuthStore((s) => s.refreshUser);
  const toast = useToast();
  const [nickname, setNickname] = useState(user.nickname);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = () => {
    if (!nickname.trim()) {
      toast.error("昵称不能为空");
      return;
    }
    if (password && password.length < 6) {
      toast.error("密码至少 6 位");
      return;
    }
    if (password && password !== confirm) {
      toast.error("两次密码输入不一致");
      return;
    }
    setSaving(true);
    const next = { ...user, nickname: nickname.trim() };
    if (password) next.password = password;
    authService.setCurrent(next);
    refreshUser();
    setPassword("");
    setConfirm("");
    setSaving(false);
    toast.success("资料已保存");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-xl font-semibold text-ink-900">个人资料</h1>
        <p className="text-xs text-ink-500 mt-1">管理您的账号信息与登录凭证</p>
      </div>

      {/* Profile card */}
      <div className="card p-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-md bg-brand-800 text-white flex items-center justify-center font-serif font-bold text-xl shrink-0">
            {user.nickname.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-medium text-ink-900">{user.nickname}</h2>
              <Badge tone="gold">LV{user.level}</Badge>
              {user.verified && (
                <Badge tone="success">
                  <ShieldCheck size={11} /> 已实名
                </Badge>
              )}
            </div>
            <p className="text-xs text-ink-400 mt-1">
              账号:{user.account} · 注册于 {fmtDate(user.createdAt, false)}
            </p>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="card p-5">
        <h2 className="section-title mb-4">编辑资料</h2>
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="label">账号(只读)</label>
            <input className="input bg-ink-50 text-ink-500" value={user.account} readOnly />
          </div>
          <div>
            <label className="label">角色(只读)</label>
            <input className="input bg-ink-50 text-ink-500" value={roleLabel(user.role)} readOnly />
          </div>
          <div>
            <label className="label">昵称</label>
            <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} />
          </div>
          <div>
            <label className="label">等级(只读)</label>
            <input className="input bg-ink-50 text-ink-500" value={`LV${user.level}`} readOnly />
          </div>
          <div>
            <label className="label">新密码</label>
            <input
              className="input"
              type="password"
              placeholder="留空则不修改"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="label">确认新密码</label>
            <input
              className="input"
              type="password"
              placeholder="再次输入新密码"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button className="btn-primary" onClick={onSave} disabled={saving}>
            <UserCog size={15} /> {saving ? "保存中..." : "保存修改"}
          </button>
        </div>
      </div>
    </div>
  );
}

function roleLabel(role: Role): string {
  const map: Record<Role, string> = {
    user: "普通用户",
    merchant: "商户",
    admin: "管理员",
    sub_admin: "子管理员",
    visitor: "访客",
  };
  return map[role] || role;
}
