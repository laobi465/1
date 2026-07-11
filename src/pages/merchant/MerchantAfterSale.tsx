import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Eye } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { orderService } from "../../services/order";
import type { Order } from "../../types";
import { money, fmtDate } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState } from "../../components/ui/EmptyState";

export function MerchantAfterSale() {
  const { merchant } = useAuthStore();
  const [rows, setRows] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetch = useCallback(() => {
    if (!merchant) return;
    const res = orderService.list({ merchantId: merchant.id, status: "refunded", page, pageSize: 10 });
    setRows(res.rows);
    setTotal(res.total);
    setPages(res.pages);
  }, [merchant?.id, page]);

  useEffect(() => { fetch(); }, [fetch]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const columns: Column<Order>[] = [
    { key: "orderNo", title: "订单号", render: (o) => <span className="font-mono text-xs text-ink-800">{o.orderNo}</span> },
    { key: "items", title: "商品", render: (o) => (
      <div className="max-w-[220px] truncate text-ink-700">{o.items.map((it) => it.name).join(", ")}</div>
    ) },
    { key: "amount", title: "退款金额", align: "right", render: (o) => <span className="font-mono text-danger tabular">{money(o.amount)}</span> },
    { key: "refundReason", title: "退款原因", render: (o) => <span className="text-ink-600 text-xs">{o.refundReason || "—"}</span> },
    { key: "createdAt", title: "时间", render: (o) => <span className="text-ink-500 text-xs">{fmtDate(o.createdAt)}</span> },
    { key: "actions", title: "操作", align: "right", render: (o) => (
      <Link to={`/merchant/orders/${o.id}`} className="btn-ghost btn-sm"><Eye size={13} /> 详情</Link>
    ) },
  ];

  return (
    <div>
      <PageHeader title="售后处理" subtitle="查看已退款订单与售后记录" />

      {rows.length === 0 && total === 0 ? (
        <div className="card">
          <EmptyState title="暂无售后记录" hint="已退款的订单将展示在此处" />
        </div>
      ) : (
        <>
          <DataTable columns={columns} rows={rows} empty="暂无售后记录" />
          <Pagination page={page} pages={pages} total={total} pageSize={10} onChange={setPage} />
        </>
      )}
    </div>
  );
}
