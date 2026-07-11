import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Upload, Trash2, AlertTriangle, KeyRound } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { productService } from "../../services/product";
import { cardService } from "../../services/card";
import type { CardSecret, CardStatus, Product } from "../../types";
import { fmtDate, maskSecret, num } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { FilterBar } from "../../components/ui/Tabs";
import { Select } from "../../components/ui/Form";
import { StatusBadge, Badge } from "../../components/ui/Badge";
import { StatCard } from "../../components/ui/StatCard";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";

const STATUS_OPTIONS = [
  { label: "全部", value: "all" },
  { label: "未售", value: "unsold" },
  { label: "已售", value: "sold" },
];

export function MerchantCards() {
  const { merchant } = useAuthStore();
  const toast = useToast();
  const [products] = useState<Product[]>(() => (merchant ? productService.byMerchant(merchant.id) : []));
  const [productId, setProductId] = useState("");
  const [status, setStatus] = useState<CardStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [allCards, setAllCards] = useState<CardSecret[]>([]);
  const [delTarget, setDelTarget] = useState<CardSecret | null>(null);
  const pageSize = 10;

  useEffect(() => {
    if (!merchant) return;
    if (!productId && products.length) setProductId(products[0].id);
  }, [merchant?.id, products]);

  useEffect(() => {
    if (!productId) { setAllCards([]); return; }
    setAllCards(cardService.list(productId, status === "all" ? undefined : status));
    setPage(1);
  }, [productId, status]);

  const summary = useMemo(() => {
    if (!productId) return { unsold: 0, sold: 0 };
    return {
      unsold: cardService.list(productId, "unsold").length,
      sold: cardService.list(productId, "sold").length,
    };
  }, [productId, allCards]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return allCards.slice(start, start + pageSize);
  }, [allCards, page]);

  const pages = Math.max(1, Math.ceil(allCards.length / pageSize));

  const onConfirmDelete = async () => {
    if (!delTarget) return;
    await cardService.remove(delTarget.id);
    toast.success("卡密已删除");
    setDelTarget(null);
    if (productId) setAllCards(cardService.list(productId, status === "all" ? undefined : status));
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

  const columns: Column<CardSecret>[] = [
    { key: "content", title: "卡密内容", render: (c) => (
      <span className="card-secret">{c.status === "sold" ? maskSecret(c.content) : c.content}</span>
    ) },
    { key: "status", title: "状态", render: (c) => <StatusBadge status={c.status} /> },
    { key: "createdAt", title: "创建时间", render: (c) => <span className="text-ink-500">{fmtDate(c.createdAt)}</span> },
    { key: "soldAt", title: "售出时间", render: (c) => <span className="text-ink-500">{c.soldAt ? fmtDate(c.soldAt) : "-"}</span> },
    { key: "actions", title: "操作", align: "right", render: (c) => (
      <button className="btn-ghost btn-sm text-danger hover:bg-danger/5" onClick={() => setDelTarget(c)} disabled={c.status === "sold"}>
        <Trash2 size={13} /> 删除
      </button>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="卡密库存"
        subtitle="管理商品卡密库存,导入与删除"
        actions={<Link to="/merchant/cards/import" className="btn-primary"><Upload size={16} /> 导入卡密</Link>}
      />

      {products.length === 0 ? (
        <div className="card py-16 text-center text-sm text-ink-400">
          <KeyRound size={32} className="mx-auto text-ink-300 mb-3" />
          暂无商品,请先创建商品后再导入卡密
        </div>
      ) : (
        <>
          <FilterBar>
            <Select
              value={productId}
              onChange={(v) => setProductId(v)}
              options={products.map((p) => ({ label: p.name, value: p.id }))}
              className="w-56"
            />
            <Select
              value={status}
              onChange={(v) => setStatus(v as CardStatus | "all")}
              options={STATUS_OPTIONS}
              className="w-36"
            />
          </FilterBar>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <StatCard title="未售卡密" value={num(summary.unsold)} hint="可分配库存" tone="success" icon={<KeyRound size={20} />} />
            <StatCard title="已售卡密" value={num(summary.sold)} hint="已分配给订单" tone="warning" icon={<KeyRound size={20} />} />
          </div>

          <DataTable columns={columns} rows={paged} empty="该商品暂无卡密,点击右上角导入" />

          <Pagination page={page} pages={pages} total={allCards.length} pageSize={pageSize} onChange={setPage} />

          <div className="mt-3">
            <Badge tone="info">提示</Badge>
            <span className="text-xs text-ink-400 ml-2">已售卡密不可删除;卡密内容在已售状态下脱敏展示</span>
          </div>
        </>
      )}

      <Modal
        open={!!delTarget}
        onClose={() => setDelTarget(null)}
        title="删除卡密"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setDelTarget(null)}>取消</button>
            <button className="btn-danger" onClick={onConfirmDelete}>确认删除</button>
          </>
        }
      >
        <p className="text-sm text-ink-600">确定要删除该卡密吗?删除后不可恢复。</p>
      </Modal>
    </div>
  );
}
