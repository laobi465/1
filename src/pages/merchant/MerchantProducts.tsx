import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, ArrowUpCircle, ArrowDownCircle, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { productService } from "../../services/product";
import type { Product, ProductStatus } from "../../types";
import { money, num } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { FilterBar } from "../../components/ui/Tabs";
import { SearchInput, Select } from "../../components/ui/Form";
import { StatusBadge, Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";

const STATUS_OPTIONS = [
  { label: "全部状态", value: "all" },
  { label: "在售", value: "on_sale" },
  { label: "已下架", value: "off_shelf" },
  { label: "待审核", value: "pending" },
  { label: "草稿", value: "draft" },
];

export function MerchantProducts() {
  const { merchant } = useAuthStore();
  const toast = useToast();
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<ProductStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [delTarget, setDelTarget] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(() => {
    if (!merchant) return;
    setLoading(true);
    const res = productService.list({ merchantId: merchant.id, status, keyword, page, pageSize: 10 });
    setRows(res.rows);
    setTotal(res.total);
    setPages(res.pages);
    setLoading(false);
  }, [merchant?.id, status, keyword, page]);

  useEffect(() => { fetch(); }, [fetch]);

  const onToggleShelf = async (p: Product) => {
    await productService.toggleShelf(p.id);
    toast.success(p.status === "on_sale" ? "已下架" : "已上架");
    fetch();
  };

  const onConfirmDelete = async () => {
    if (!delTarget) return;
    await productService.remove(delTarget.id);
    toast.success("商品已删除");
    setDelTarget(null);
    fetch();
  };

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const catName = (id: string) => merchant.categories.find((c) => c.id === id)?.name || "-";

  const columns: Column<Product>[] = [
    { key: "name", title: "商品名", render: (p) => (
      <div className="flex items-center gap-2">
        <span className="font-medium text-ink-800">{p.name}</span>
        {p.isPresale && <Badge tone="gold">预售</Badge>}
      </div>
    ) },
    { key: "categoryId", title: "分类", render: (p) => <span className="text-ink-600">{catName(p.categoryId)}</span> },
    { key: "price", title: "价格", align: "right", render: (p) => <span className="font-mono text-ink-900 tabular">{money(p.price)}</span> },
    { key: "stock", title: "库存", align: "right", render: (p) => (
      <span className={p.stock < 10 ? "font-mono text-danger tabular" : "font-mono text-ink-700 tabular"}>{num(p.stock)}</span>
    ) },
    { key: "sold", title: "销量", align: "right", render: (p) => <span className="font-mono text-ink-700 tabular">{num(p.sold)}</span> },
    { key: "status", title: "状态", render: (p) => <StatusBadge status={p.status} /> },
    { key: "delivery", title: "发货", render: (p) => <Badge tone={p.delivery === "auto" ? "success" : "neutral"}>{p.delivery === "auto" ? "自动" : "手动"}</Badge> },
    { key: "actions", title: "操作", align: "right", render: (p) => (
      <div className="flex items-center justify-end gap-1">
        <Link to={`/merchant/products/${p.id}/edit`} className="btn-ghost btn-sm"><Pencil size={13} /> 编辑</Link>
        <button className="btn-ghost btn-sm" onClick={() => onToggleShelf(p)}>
          {p.status === "on_sale" ? <><ArrowDownCircle size={13} /> 下架</> : <><ArrowUpCircle size={13} /> 上架</>}
        </button>
        <button className="btn-ghost btn-sm text-danger hover:bg-danger/5" onClick={() => setDelTarget(p)}><Trash2 size={13} /> 删除</button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="商品列表"
        subtitle="管理在售商品、库存与上下架状态"
        actions={<Link to="/merchant/products/new" className="btn-primary"><Plus size={16} /> 新增商品</Link>}
      />

      <FilterBar>
        <SearchInput value={keyword} onChange={(v) => { setKeyword(v); setPage(1); }} placeholder="搜索商品名称..." className="w-64" />
        <Select
          value={status}
          onChange={(v) => { setStatus(v as ProductStatus | "all"); setPage(1); }}
          options={STATUS_OPTIONS}
          className="w-40"
        />
      </FilterBar>

      <DataTable columns={columns} rows={rows} empty={loading ? "加载中..." : "暂无商品,点击右上角新增"} />

      <Pagination page={page} pages={pages} total={total} pageSize={10} onChange={setPage} />

      <Modal
        open={!!delTarget}
        onClose={() => setDelTarget(null)}
        title="删除商品"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setDelTarget(null)}>取消</button>
            <button className="btn-danger" onClick={onConfirmDelete}>确认删除</button>
          </>
        }
      >
        <p className="text-sm text-ink-600">确定要删除商品「<span className="font-medium text-ink-900">{delTarget?.name}</span>」吗?删除后不可恢复,关联卡密将一并清理。</p>
      </Modal>
    </div>
  );
}
