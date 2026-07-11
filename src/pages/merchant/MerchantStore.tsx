import { useState } from "react";
import { Link } from "react-router-dom";
import { Save, ExternalLink, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { merchantService } from "../../services/merchant";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

export function MerchantStore() {
  const { merchant, refreshMerchant } = useAuthStore();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(merchant?.name || "");
  const [intro, setIntro] = useState(merchant?.intro || "");
  const [notice, setNotice] = useState(merchant?.notice || "");
  const [contact, setContact] = useState(merchant?.contact || "");
  const [logo, setLogo] = useState(merchant?.logo || "");

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const onSave = async () => {
    if (!name.trim()) { toast.error("请填写店铺名称"); return; }
    setSaving(true);
    try {
      await merchantService.update(merchant.id, {
        name: name.trim(),
        intro: intro.trim(),
        notice: notice.trim(),
        contact: contact.trim(),
        logo: logo.trim(),
      });
      refreshMerchant();
      toast.success("店铺信息已保存");
    } catch {
      toast.error("保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="店铺设置"
        subtitle="维护店铺基本信息、公告与联系方式"
        actions={<button className="btn-primary" disabled={saving} onClick={onSave}><Save size={16} /> {saving ? "保存中..." : "保存"}</button>}
      />

      <div className="card p-6 space-y-5">
        <Field label="店铺名称" required>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>

        <Field label="店铺简介" hint="展示在店铺首页,建议 50 字以内">
          <textarea className="input min-h-[70px]" value={intro} onChange={(e) => setIntro(e.target.value)} placeholder="一句话介绍你的店铺" />
        </Field>

        <Field label="店铺公告" hint="展示在店铺顶部,可发布活动、发货说明等">
          <textarea className="input min-h-[90px]" value={notice} onChange={(e) => setNotice(e.target.value)} placeholder="如:本店全自动发卡,24小时在线..." />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="客服联系方式" hint="QQ/微信/邮箱">
            <input className="input" value={contact} onChange={(e) => setContact(e.target.value)} />
          </Field>
          <Field label="Logo URL" hint="选填,建议正方形图片">
            <input className="input" value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="https://..." />
          </Field>
        </div>

        <div className="p-4 bg-ink-50 rounded border border-ink-200">
          <div className="text-xs text-ink-500 mb-2">店铺访问路径</div>
          <div className="flex items-center gap-2">
            <code className="card-secret">/shop/{merchant.code}</code>
            <Link to={`/shop/${merchant.code}`} className="link text-xs inline-flex items-center gap-1">访问 <ExternalLink size={12} /></Link>
            <Link to="/merchant/store/path" className="link text-xs ml-3">修改路径</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
