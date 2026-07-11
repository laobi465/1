import { useState } from "react";
import { Link } from "react-router-dom";
import { Save, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { merchantService } from "../../services/merchant";
import type { Category } from "../../types";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

const PRESET_COLORS = [
  { name: "品牌蓝", value: "#1E5AA8" },
  { name: "深邃蓝", value: "#0B2A4A" },
  { name: "金质", value: "#C8A24B" },
  { name: "翡翠绿", value: "#0F766E" },
  { name: "酒红", value: "#9F1239" },
  { name: "石墨", value: "#334155" },
];

export function MerchantStoreDecorate() {
  const { merchant, refreshMerchant } = useAuthStore();
  const toast = useToast();
  const [themeColor, setThemeColor] = useState(merchant?.themeColor || "#1E5AA8");
  const [banner, setBanner] = useState(merchant?.banner || "");
  const [cats, setCats] = useState<Category[]>(merchant?.categories || []);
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

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...cats];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    next.forEach((c, i) => (c.sort = i));
    setCats(next);
  };

  const onSave = async () => {
    setSaving(true);
    try {
      await merchantService.update(merchant.id, { themeColor, banner: banner.trim() });
      await merchantService.setCategories(merchant.id, cats);
      refreshMerchant();
      toast.success("装修设置已保存");
    } catch {
      toast.error("保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="店铺装修"
        subtitle="自定义店铺主题色、Banner 与分类排序"
        breadcrumb={<Link to="/merchant/store" className="link">店铺设置</Link>}
        actions={<button className="btn-primary" disabled={saving} onClick={onSave}><Save size={16} /> {saving ? "保存中..." : "保存"}</button>}
      />

      <div className="card p-6 space-y-6">
        <div>
          <label className="label">主题色</label>
          <div className="flex flex-wrap gap-3">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setThemeColor(c.value)}
                className={`flex items-center gap-2 p-2 rounded border-2 transition-all ${themeColor === c.value ? "border-brand-500 bg-brand-50" : "border-ink-200 hover:border-ink-300"}`}
              >
                <span className="w-6 h-6 rounded-full border border-ink-200" style={{ backgroundColor: c.value }} />
                <span className="text-xs text-ink-700">{c.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-ink-500">自定义:</span>
            <input type="color" value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="w-10 h-8 rounded border border-ink-200" />
            <code className="text-xs text-ink-500 font-mono">{themeColor}</code>
          </div>
        </div>

        <Field label="Banner 图片 URL" hint="选填,展示在店铺顶部横幅">
          <input className="input" value={banner} onChange={(e) => setBanner(e.target.value)} placeholder="https://..." />
        </Field>

        <div>
          <label className="label">分类排序</label>
          <div className="border border-ink-200 rounded divide-y divide-ink-100">
            {cats.map((c, i) => (
              <div key={c.id} className="flex items-center justify-between px-4 py-2.5">
                <span className="text-sm text-ink-700">{c.name}</span>
                <div className="flex items-center gap-1">
                  <button className="btn-ghost btn-sm" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={13} /></button>
                  <button className="btn-ghost btn-sm" disabled={i === cats.length - 1} onClick={() => move(i, 1)}><ArrowDown size={13} /></button>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-1 text-xs text-ink-400">通过上下箭头调整分类展示顺序</p>
        </div>

        <div className="p-4 rounded border border-ink-200" style={{ backgroundColor: themeColor + "10" }}>
          <div className="text-xs text-ink-500 mb-2">效果预览</div>
          <div className="h-16 rounded flex items-center px-4 text-white" style={{ backgroundColor: themeColor }}>
            <span className="font-serif font-semibold">{merchant.name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
