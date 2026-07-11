import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { productService } from "../../services/product";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field, Select } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

const DEPOSIT_OPTIONS = [
  { label: "10% 定金", value: "10" },
  { label: "30% 定金", value: "30" },
  { label: "50% 定金", value: "50" },
  { label: "100% 全款", value: "100" },
];

export function MerchantPresaleNew() {
  const { merchant } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();
  const products = useMemo(
    () => (merchant ? productService.byMerchant(merchant.id) : []),
    [merchant?.id]
  );
  const [productId, setProductId] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [depositRate, setDepositRate] = useState("30");
  const [limit, setLimit] = useState("5");
  const [autoShip, setAutoShip] = useState(true);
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

  const onSubmit = async () => {
    if (!productId) { toast.error("请选择商品"); return; }
    if (!startAt) { toast.error("请设置开售时间"); return; }
    if (!endAt) { toast.error("请设置结束时间"); return; }
    setSaving(true);
    try {
      await productService.update(productId, { isPresale: true });
      toast.success("预售已创建,买家可在开售后预定");
      navigate("/merchant/presale");
    } catch {
      toast.error("创建失败,请重试");
    } finally {
      setSaving(false);
    }
  };

  const breadcrumb = (
    <Link to="/merchant/presale" className="link inline-flex items-center gap-1"><ArrowLeft size={12} /> 预售列表</Link>
  );

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="创建预售"
        subtitle="选定商品并配置预售规则,到点自动发货"
        breadcrumb={breadcrumb}
        actions={<button className="btn-primary" disabled={saving} onClick={onSubmit}><Save size={16} /> {saving ? "保存中..." : "创建预售"}</button>}
      />

      {products.length === 0 ? (
        <div className="card py-16 text-center text-sm text-ink-400">暂无可选商品,请先创建商品</div>
      ) : (
        <div className="card p-6 space-y-5">
          <Field label="预售商品" required>
            <Select
              value={productId}
              onChange={(v) => setProductId(v)}
              options={[{ label: "请选择商品", value: "" }, ...products.map((p) => ({ label: p.name, value: p.id }))]}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="开售时间" required>
              <input type="datetime-local" className="input" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
            </Field>
            <Field label="结束时间" required>
              <input type="datetime-local" className="input" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="定金比例">
              <Select value={depositRate} onChange={(v) => setDepositRate(v)} options={DEPOSIT_OPTIONS} />
            </Field>
            <Field label="单次限购">
              <input type="number" min="1" className="input" value={limit} onChange={(e) => setLimit(e.target.value)} />
            </Field>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-brand-500" checked={autoShip} onChange={(e) => setAutoShip(e.target.checked)} />
            <span className="text-sm text-ink-700">到点自动发货(无需人工介入)</span>
          </label>

          <div className="p-3 bg-brand-50 rounded border border-brand-200 text-xs text-brand-700">
            预售规则:买家支付定金完成预定,开售时间到达后自动转为正式订单并分配卡密。
          </div>
        </div>
      )}
    </div>
  );
}
