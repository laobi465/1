import { Link } from "react-router-dom";
import {
  ShieldCheck, KeyRound, Terminal, AlertTriangle, BadgeCheck,
  Wallet, Star, Calendar, User, Building2, Percent,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { money, fmtDate, num } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatusBadge, Badge } from "../../components/ui/Badge";
import { useToast } from "../../components/ui/Toast";

export function MerchantAccount() {
  const { merchant, user } = useAuthStore();
  const toast = useToast();

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const onPayDeposit = () => {
    toast.info("保证金补缴功能即将开放,请联系平台客服");
  };

  const items = [
    { label: "商户名称", value: merchant.name, icon: User },
    { label: "商户类型", value: merchant.type === "enterprise" ? "企业商户" : "个人商户", icon: merchant.type === "enterprise" ? Building2 : User },
    { label: "商户等级", value: <Badge tone="gold">LV{merchant.level}</Badge>, icon: Star },
    { label: "信用分", value: <span className="font-mono tabular text-ink-900">{merchant.creditScore}</span>, icon: BadgeCheck },
    { label: "手续费率", value: <span className="font-mono tabular text-ink-900">{(merchant.rate * 100).toFixed(1)}%</span>, icon: Percent },
    { label: "保证金", value: <span className="font-mono tabular text-ink-900">{money(merchant.deposit)}</span>, icon: Wallet },
    { label: "保证金状态", value: merchant.depositPaid ? <Badge tone="success">已缴纳</Badge> : <Badge tone="danger">未缴纳</Badge>, icon: ShieldCheck },
    { label: "入驻时间", value: <span className="text-ink-600">{fmtDate(merchant.createdAt, false)}</span>, icon: Calendar },
    { label: "关联账号", value: <code className="text-xs text-ink-500 font-mono">{user?.account}</code>, icon: User },
  ];

  return (
    <div>
      <PageHeader
        title="基本信息"
        subtitle="商户资质与账户核心信息"
        actions={
          <>
            <Link to="/merchant/account/security" className="btn-secondary"><KeyRound size={14} /> 安全设置</Link>
            <Link to="/merchant/account/api" className="btn-secondary"><Terminal size={14} /> API 密钥</Link>
          </>
        }
      />

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-6 lg:col-span-2">
          <h3 className="section-title text-base mb-4">商户资质</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
            {items.map((it) => (
              <div key={it.label}>
                <div className="flex items-center gap-1.5 text-xs text-ink-400 mb-1.5">
                  <it.icon size={12} /> {it.label}
                </div>
                <div className="text-sm text-ink-800">{it.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="section-title text-base mb-3">商户状态</h3>
            <div className="flex items-center gap-2 mb-3">
              <StatusBadge status={merchant.status} />
              <span className="text-xs text-ink-400">{merchant.status === "approved" ? "正常营业" : "受限"}</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-ink-500">累计销量</span><span className="font-mono tabular text-ink-900">{num(merchant.totalSales)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">累计销售额</span><span className="font-mono tabular text-ink-900">{money(merchant.totalAmount)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">店铺评分</span><span className="font-mono tabular text-gold-500">{merchant.rating.toFixed(1)} ({num(merchant.ratingCount)})</span></div>
            </div>
          </div>

          {!merchant.depositPaid && (
            <div className="card p-5 border-danger/30">
              <h3 className="section-title text-base mb-2 text-danger">保证金未缴纳</h3>
              <p className="text-xs text-ink-500 mb-3">缴纳保证金后方可享受完整权限,违规时将用于先行赔付。</p>
              <button className="btn-danger w-full" onClick={onPayDeposit}>立即补缴 {money(merchant.deposit)}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
