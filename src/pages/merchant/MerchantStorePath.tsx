import { useState } from "react";
import { Link } from "react-router-dom";
import { Save, ExternalLink, AlertTriangle, Check } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { merchantService } from "../../services/merchant";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

export function MerchantStorePath() {
  const { merchant, refreshMerchant } = useAuthStore();
  const toast = useToast();
  const [code, setCode] = useState(merchant?.code || "");
  const [saving, setSaving] = useState(false);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const valid = /^[a-z0-9-]{3,20}$/.test(code);
  const conflict = code !== merchant.code && merchantService.getByCode(code) !== null;

  const onSave = async () => {
    if (!valid) { toast.error("路径格式不符合规则"); return; }
    if (conflict) { toast.error("该路径已被占用"); return; }
    setSaving(true);
    try {
      await merchantService.update(merchant.id, { code });
      refreshMerchant();
      toast.success("店铺路径已更新");
    } catch {
      toast.error("保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="子路径设置"
        subtitle="设置店铺独立访问路径码"
        breadcrumb={<Link to="/merchant/store" className="link">店铺设置</Link>}
        actions={<button className="btn-primary" disabled={saving || !valid || conflict} onClick={onSave}><Save size={16} /> {saving ? "保存中..." : "保存"}</button>}
      />

      <div className="card p-6 space-y-5">
        <Field label="店铺路径码" required hint="3-20 字符,仅支持小写字母/数字/连字符">
          <div className="flex items-center gap-2">
            <span className="text-ink-500 text-sm">/shop/</span>
            <input
              className="input flex-1 font-mono"
              value={code}
              onChange={(e) => setCode(e.target.value.toLowerCase())}
              placeholder="your-shop"
            />
          </div>
        </Field>

        <div className="flex items-center gap-2">
          {valid ? <Check size={14} className="text-success" /> : <AlertTriangle size={14} className="text-warning" />}
          <span className="text-xs text-ink-500">
            {valid ? (conflict ? "该路径已被占用,请更换" : "格式正确,可用") : "格式不合规"}
          </span>
        </div>

        <div className="p-4 bg-ink-50 rounded border border-ink-200">
          <div className="text-xs text-ink-500 mb-2">访问预览</div>
          <div className="flex items-center gap-2">
            <code className="card-secret">/shop/{code || "your-shop"}</code>
            <Link to={`/shop/${code || merchant.code}`} className="link text-xs inline-flex items-center gap-1">访问 <ExternalLink size={12} /></Link>
          </div>
        </div>

        <div className="space-y-1.5 text-xs text-ink-500">
          <p className="font-medium text-ink-600">命名规则</p>
          <p>· 长度 3-20 个字符</p>
          <p>· 仅支持小写字母、数字、连字符(-)</p>
          <p>· 路径码全局唯一,被占用时无法保存</p>
          <p>· 修改后旧路径将失效,请及时通知买家</p>
        </div>
      </div>
    </div>
  );
}
