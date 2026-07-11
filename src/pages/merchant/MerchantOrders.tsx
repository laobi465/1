import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, Flag, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { orderService } from "../../services/order";
import type { Order, OrderStatus } from "../../types";
import { money, fmtDate, maskSecret } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { FilterBar } from "../../components/ui/Tabs";
import { SearchInput, Select } from "../../components/ui/Form";
import { StatusBadge } from "../../components/ui/Badge";
import { useToast } from "../../components/ui/Toast";

const STATUS_OPTIONS = [
  { label: "全部状态", value: "all" },
  { label: "待支付", value: "pending" },
  { label: "已支付", value: "paid" },
  { label: "已发货", value: "shipped" },
  { label: "已关闭", value: "closed" },
  { label: "已退款", value: "refunded" },
];

export function MerchantOrders() {
  const { merchant } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetch = useCallback(() => {
    if (!merchant) return;
    const res = orderService.list({ merchantId: merchant.id, status, keyword, page, pageSize: 10 });
    setRows(res.rows);
    setTotal(res.total);
    setPages(res.pages);
  }, [merchant?.id, status, keyword, page]);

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

  const onMark = async (o: Order) => {
    const mark = window.prompt("请输入订单标记备注:", o.mark || "");
    if (mark === null) return;
    await orderService.mark(o.id, mark);
    toast.success("标记已更新");
    fetch();
  };

  const columns: Column<Order>[] = [
    { key: "orderNo", title: "订单号", render: (o) => <span className="font-mono text-xs text-ink-800">{o.orderNo}</span> },
    { key: "items", title: "商品", render: (o) => (
      <div className="max-w-[200px] truncate text-ink-700">{o.items.map((it) => it.name).join(", ")}</div>
    ) },
    { key: "amount", title: "金额", align: "right", render: (o) => <span className="font-mono text-ink-900 tabular">{money(o.amount)}</span> },
    { key: "fee", title: "手续费", align: "right", render: (o) => <span className="font-mono text-ink-500 tabular">{money(o.fee)}</span> },
    { key: "status", title: "状态", render: (o) => <StatusBadge status={o.status} /> },
    { key: "contact", title: "买家", render: (o) => <span className="text-ink-600">{maskSecret(o.contact)}</span> },
    { key: "createdAt", title: "时间", render: (o) => <span className="text-ink-500 text-xs">{fmtDate(o.createdAt)}</span> },
    { key: "actions", title: "操作", align: "right", render: (o) => (
      <div className="flex items-center justify-end gap-1">
        <Link to={`/merchant/orders/${o.id}`} className="btn-ghost btn-sm"><Eye size={13} /> 详情</Link>
        <button className="btn-ghost btn-sm" onClick={() => onMark(o)}><Flag size={13} /> 标记</button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title="订单列表" subtitle="查看与处理店铺全部订单" />

      <FilterBar>
        <SearchInput value={keyword} onChange={(v) => { setKeyword(v); setPage(1); }} placeholder="搜索订单号/联系方式..." className="w-64" />
        <Select
          value={status}
          onChange={(v) => { setStatus(v as OrderStatus | "all"); setPage(1); }}
          options={STATUS_OPTIONS}
          className="w-40"
        />
      </FilterBar>

      <DataTable columns={columns} rows={rows} empty="暂无订单" onRowClick={(o) => navigate(`/merchant/orders/${o.id}`)} />

      <Pagination page={page} pages={pages} total={total} pageSize={10} onChange={setPage} />
    </div>
  );
}
