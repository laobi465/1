import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Upload, CheckCircle2, AlertTriangle, FileText } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { productService } from "../../services/product";
import { cardService } from "../../services/card";
import type { Product } from "../../types";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field, Select } from "../../components/ui/Form";
import { Badge } from "../../components/ui/Badge";
import { useToast } from "../../components/ui/Toast";

export function MerchantCardsImport() {
  const { merchant } = useAuthStore();
  const toast = useToast();
  const [products] = useState<Product[]>(() => (merchant ? productService.byMerchant(merchant.id) : []));
  const [productId, setProductId] = useState("");
  const [raw, setRaw] = useState("");
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; duplicated: number } | null>(null);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const onImport = async () => {
    if (!productId) { toast.error("请选择商品"); return; }
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) { toast.error("请输入卡密内容"); return; }
    setImporting(true);
    try {
      const res = await cardService.importCards(productId, lines);
      setResult(res);
      toast.success(`成功导入 ${res.imported} 条卡密`);
      setRaw("");
    } catch {
      toast.error("导入失败,请重试");
    } finally {
      setImporting(false);
    }
  };

  const breadcrumb = (
    <Link to="/merchant/cards" className="link inline-flex items-center gap-1"><ArrowLeft size={12} /> 卡密列表</Link>
  );

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="导入卡密"
        subtitle="批量导入卡密库存,自动去重"
        breadcrumb={breadcrumb}
        actions={<Link to="/merchant/cards" className="btn-ghost"><ArrowLeft size={16} /> 返回</Link>}
      />

      {products.length === 0 ? (
        <div className="card py-16 text-center text-sm text-ink-400">暂无商品,请先创建商品</div>
      ) : (
        <>
          <div className="card p-6 space-y-5">
            <Field label="选择商品" required>
              <Select
                value={productId}
                onChange={(v) => setProductId(v)}
                options={[{ label: "请选择商品", value: "" }, ...products.map((p) => ({ label: `${p.name} (库存 ${p.stock})`, value: p.id }))]}
              />
            </Field>

            <Field label="卡密内容" required hint="每行一个卡密,支持批量粘贴。重复内容将自动跳过">
              <textarea
                className="input min-h-[180px] font-mono text-xs"
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                placeholder={"ABCD-1234-EFGH-5678\nIJKL-9012-MNOP-3456\n..."}
              />
            </Field>

            <div className="flex items-start gap-2 p-3 bg-ink-50 rounded border border-ink-200">
              <FileText size={16} className="text-ink-400 mt-0.5 shrink-0" />
              <div className="text-xs text-ink-500 leading-relaxed">
                <p className="font-medium text-ink-600 mb-1">格式说明</p>
                每行一个卡密字符串,支持任意字符组合。导入时自动去除首尾空格,完全相同的内容视为重复并跳过。
              </div>
            </div>

            <button className="btn-primary" disabled={importing} onClick={onImport}>
              <Upload size={16} /> {importing ? "导入中..." : "开始导入"}
            </button>
          </div>

          {result && (
            <div className="card p-5 mt-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 size={18} className="text-success" />
                <h3 className="font-medium text-ink-800">导入结果</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-ink-200 rounded p-4">
                  <div className="text-xs text-ink-500">成功导入</div>
                  <div className="font-mono text-2xl text-success font-semibold tabular mt-1">{result.imported}</div>
                </div>
                <div className="border border-ink-200 rounded p-4">
                  <div className="text-xs text-ink-500">重复跳过</div>
                  <div className="font-mono text-2xl text-warning font-semibold tabular mt-1">{result.duplicated}</div>
                </div>
              </div>
              <div className="mt-3">
                <Badge tone="success">完成</Badge>
                <Link to="/merchant/cards" className="link text-xs ml-2">查看卡密列表</Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
