import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { productService } from "../../services/product";
import type { DeliveryType } from "../../types";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field, Select } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

interface FormState {
  name: string;
  categoryId: string;
  price: string;
  originalPrice: string;
  stock: string;
  limit: string;
  delivery: DeliveryType;
  isPresale: boolean;
  description: string;
  image: string;
}

export function MerchantProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { merchant } = useAuthStore();
  const toast = useToast();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>({
    name: "",
    categoryId: "",
    price: "",
    originalPrice: "",
    stock: "0",
    limit: "5",
    delivery: "auto",
    isPresale: false,
    description: "",
    image: "",
  });

  useEffect(() => {
    if (!isEdit || !id) return;
    const p = productService.get(id);
    if (!p) { toast.error("商品不存在"); navigate("/merchant/products"); return; }
    setForm({
      name: p.name,
      categoryId: p.categoryId,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      stock: String(p.stock),
      limit: String(p.limit),
      delivery: p.delivery,
      isPresale: p.isPresale,
      description: p.description,
      image: p.image,
    });
    setLoading(false);
  }, [id, isEdit]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  if (loading) return <div className="card py-16 text-center text-sm text-ink-400">加载中...</div>;

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((s) => ({ ...s, [k]: v }));

  const onSubmit = async () => {
    if (!form.name.trim()) { toast.error("请填写商品名称"); return; }
    if (!form.categoryId) { toast.error("请选择商品分类"); return; }
    const price = Number(form.price);
    if (!price || price <= 0) { toast.error("请填写有效价格"); return; }
    setSaving(true);
    try {
      const payload = {
        merchantId: merchant.id,
        name: form.name.trim(),
        categoryId: form.categoryId,
        price,
        originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
        stock: Number(form.stock) || 0,
        limit: Number(form.limit) || 5,
        delivery: form.delivery,
        isPresale: form.isPresale,
        description: form.description,
        image: form.image,
        sort: 0,
      };
      if (isEdit && id) {
        await productService.update(id, payload);
        toast.success("商品已更新");
      } else {
        await productService.create(payload);
        toast.success("商品已创建,等待审核");
      }
      navigate("/merchant/products");
    } catch {
      toast.error("操作失败,请重试");
    } finally {
      setSaving(false);
    }
  };

  const breadcrumb = (
    <Link to="/merchant/products" className="link inline-flex items-center gap-1"><ArrowLeft size={12} /> 商品列表</Link>
  );

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={isEdit ? "编辑商品" : "新增商品"}
        subtitle={isEdit ? "修改商品信息与库存" : "创建一个新的数字商品"}
        breadcrumb={breadcrumb}
        actions={<button className="btn-primary" disabled={saving} onClick={onSubmit}><Save size={16} /> {saving ? "保存中..." : "保存"}</button>}
      />

      <div className="card p-6 space-y-5">
        <Field label="商品名称" required>
          <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="如:腾讯视频会员月卡" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="商品分类" required>
            <Select
              value={form.categoryId}
              onChange={(v) => set("categoryId", v)}
              options={[{ label: "请选择分类", value: "" }, ...merchant.categories.map((c) => ({ label: c.name, value: c.id }))]}
            />
          </Field>
          <Field label="发货方式">
            <Select
              value={form.delivery}
              onChange={(v) => set("delivery", v as DeliveryType)}
              options={[{ label: "自动发卡", value: "auto" }, { label: "手动发货", value: "manual" }]}
            />
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Field label="售价(元)" required>
            <input type="number" step="0.01" min="0" className="input" value={form.price} onChange={(e) => set("price", e.target.value)} />
          </Field>
          <Field label="原价(元)" hint="选填">
            <input type="number" step="0.01" min="0" className="input" value={form.originalPrice} onChange={(e) => set("originalPrice", e.target.value)} />
          </Field>
          <Field label="库存">
            <input type="number" min="0" className="input" value={form.stock} onChange={(e) => set("stock", e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="单次限购" hint="每人每单最大购买数量">
            <input type="number" min="1" className="input" value={form.limit} onChange={(e) => set("limit", e.target.value)} />
          </Field>
          <Field label="商品图片 URL" hint="选填">
            <input className="input" value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="https://..." />
          </Field>
        </div>

        <Field label="商品描述">
          <textarea className="input min-h-[100px]" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="商品详情、使用说明、注意事项等" />
        </Field>

        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="w-4 h-4 accent-brand-500" checked={form.isPresale} onChange={(e) => set("isPresale", e.target.checked)} />
          <span className="text-sm text-ink-700">设为预售商品(开售后买家可预定)</span>
        </label>
      </div>
    </div>
  );
}
