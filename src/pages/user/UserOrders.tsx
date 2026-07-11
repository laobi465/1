import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { orderService } from "../../services/order";
import { money, fmtDate } from "../../lib/format";
import { StatusBadge } from "../../components/ui/Badge";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { Tabs } from "../../components/ui/Tabs";
import type { Order, OrderStatus } from "../../types";

const PAGE_SIZE = 10;

const tabs = [
  { key: "all", label: "全部" },
  { key: "paid", label: "已支付" },
  { key: "shipped", label: "已发货" },
  { key: "closed", label: "已关闭" },
  { key: "refunded", label: "已退款" },
];

export function UserOrders() {
  const user = useAuthStore((s) => s.user)!;
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);

  const status = tab as OrderStatus | "all";
  const result = orderService.list({ userId: user.id, status, page, pageSize: PAGE_SIZE });

  const columns = [
    {
      key: "orderNo",
      title: "订单号",
      render: (o: Order) => <span className="font-mono text-xs text-ink-700">{o.orderNo}</span>,
    },
    {
      key: "items",
      title: "商品",
      render: (o: Order) => (
        <span className="text-ink-700 line-clamp-1">{o.items.map((it) => it.name).join("、")}</span>
      ),
    },
    {
      key: "amount",
      title: "金额",
      align: "right" as const,
      render: (o: Order) => <span className="font-mono text-brand-600 font-medium">{money(o.amount)}</span>,
    },
    { key: "status", title: "状态", render: (o: Order) => <StatusBadge status={o.status} /> },
    {
      key: "createdAt",
      title: "时间",
      render: (o: Order) => <span className="text-xs text-ink-500">{fmtDate(o.createdAt)}</span>,
    },
    {
      key: "action",
      title: "操作",
      align: "right" as const,
      render: (o: Order) => (
        <Link to={`/user/orders/${o.id}`} className="link text-xs inline-flex items-center gap-0.5">
          <Eye size={12} /> 查看
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-xl font-semibold text-ink-900">购买记录</h1>
        <p className="text-xs text-ink-500 mt-1">查看您的全部订单与交付状态</p>
      </div>
      <Tabs
        items={tabs}
        active={tab}
        onChange={(k) => {
          setTab(k);
          setPage(1);
        }}
      />
      <DataTable columns={columns} rows={result.rows} empty="暂无订单" />
      <Pagination
        page={result.page}
        pages={result.pages}
        total={result.total}
        pageSize={PAGE_SIZE}
        onChange={setPage}
      />
    </div>
  );
}
