import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Ban, AlertTriangle, Clock } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { productService } from "../../services/product";
import type { Product } from "../../types";
import { money, fmtDate } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { StatusBadge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";

export function MerchantPresale() {
  const { merchant } = useAuthStore();
  const toast = useToast();
  const [rows, setRows] = useState<Product[]>([]);

  useEffect(() => {
    if (!merchant) return;
    const res = productService.list({ merchantId: merchant.id, presale: true, pageSize: 9999 });
    setRows(res.rows);
  }, [merchant?.id]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const onCancel = async (p: Product) => {
    await productService.update(p.id, { isPresale: false });
    setRows((r) => r.filter((x) => x.id !== p.id));
    toast.success("已取消预售");
  };

  const columns: Column<Product>[] = [
    { key: "name", title: "商品", render: (p) => (
      <Link to={`/merchant/products/${p.id}/edit`} className="link font-medium">{p.name}</Link>
    ) },
    { key: "price", title: "价格", align: "right", render: (p) => <span className="font-mono text-ink-900 tabular">{money(p.price)}</span> },
    { key: "startAt", title: "开售时间", render: (p) => <span className="text-ink-600">{fmtDate(p.createdAt + 30 * 86400000)}</span> },
    { key: "sold", title: "已预定数", align: "right", render: (p) => <span className="font-mono text-ink-700 tabular">{p.sold}</span> },
    { key: "status", title: "状态", render: (p) => <StatusBadge status={p.status} /> },
    { key: "actions", title: "操作", align: "right", render: (p) => (
      <div className="flex items-center justify-end gap-1">
        <Link to={`/merchant/products/${p.id}/edit`} className="btn-ghost btn-sm"><Pencil size={13} /> 编辑</Link>
        <button className="btn-ghost btn-sm text-danger hover:bg-danger/5" onClick={() => onCancel(p)}><Ban size={13} /> 取消预售</button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="预售管理"
        subtitle="管理预售商品,支持定金预定与到点自动发货"
        actions={<Link to="/merchant/presale/new" className="btn-primary"><Plus size={16} /> 创建预售</Link>}
      />

      {rows.length === 0 ? (
        <div className="card">
          <EmptyState
            title="暂无预售商品"
            hint="创建预售后,买家可提前预定,到点自动发货"
            icon={<Clock size={40} strokeWidth={1.2} />}
            action={<Link to="/merchant/presale/new" className="btn-primary"><Plus size={16} /> 创建预售</Link>}
          />
        </div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  );
}
