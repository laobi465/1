import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus, RefreshCw, Eye, Edit3, Trash2, Download, Save, Database,
  Megaphone, FileText, Image as ImageIcon, Link2, ShieldAlert, Ticket,
} from "lucide-react";
import { adminService } from "../../services/admin";
import { contentService } from "../../services/content";
import { merchantService } from "../../services/merchant";
import { productService } from "../../services/product";
import { orderService } from "../../services/order";
import { financeService } from "../../services/finance";
import { yipayService } from "../../services/yipay";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { FilterBar } from "../../components/ui/Tabs";
import { SearchInput, Select, Field } from "../../components/ui/Form";
import { Modal } from "../../components/ui/Modal";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { StatCard } from "../../components/ui/StatCard";
import { BarChart, LineChart } from "../../components/ui/Chart";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import { money, num, compact, fmtDate, fromNow, maskSecret } from "../../lib/format";
import { uid } from "../../lib/utils";

interface GenericAdminPageProps {
  path: string;
  label: string;
  module?: string;
}

interface MockRow {
  id: string;
  name: string;
  status: string;
  category?: string;
  amount?: number;
  count?: number;
  operator?: string;
  ip?: string;
  remark?: string;
  createdAt: number;
}

/** 生成稳定的演示行数据 */
function genRows(label: string, count = 10): MockRow[] {
  const statuses = ["active", "pending", "approved", "on_sale", "paid", "shipped"];
  const categories = ["卡密", "账号", "软件", "代充", "课程", "会员"];
  const operators = ["超级管理员", "财务专员", "审核专员", "运营专员"];
  const rows: MockRow[] = [];
  for (let i = 0; i < count; i++) {
    rows.push({
      id: uid("row_"),
      name: `${label}记录 ${String(i + 1).padStart(3, "0")}`,
      status: statuses[(i + label.length) % statuses.length],
      category: categories[i % categories.length],
      amount: +(Math.random() * 5000 + 50).toFixed(2),
      count: Math.floor(Math.random() * 500),
      operator: operators[i % operators.length],
      ip: `114.114.${i % 255}.${(i * 7) % 255}`,
      remark: i % 3 === 0 ? "例行核查" : "",
      createdAt: Date.now() - i * 3600000 * 5,
    });
  }
  return rows;
}

export function GenericAdminPage({ path, label, module }: GenericAdminPageProps) {
  return (
    <div>
      <PageHeader
        title={label}
        subtitle={`管理控制台 · ${module || "系统"}`}
        actions={<Badge tone="neutral"><Database size={12} /> 本页演示数据</Badge>}
      />
      {renderContent(path, label)}
    </div>
  );
}

function renderContent(path: string, label: string) {
  // ===== 系统设置 / 表单类 =====
  const configPaths = [
    "/admin/system/basic", "/admin/system/info", "/admin/system/agreement", "/admin/system/email",
    "/admin/system/sms", "/admin/system/upload", "/admin/system/cache", "/admin/ranking/config",
    "/admin/ranking/rules", "/admin/risk/anti-brush", "/admin/risk/ip", "/admin/risk/device",
    "/admin/security/ssl", "/admin/security/firewall", "/admin/security/backup", "/admin/security/sensitive",
    "/admin/security/keys", "/admin/security/audit", "/admin/dev/api-doc", "/admin/dev/keys",
    "/admin/dev/webhook", "/admin/dev/sandbox", "/admin/dev/sdk",
  ];
  if (configPaths.includes(path)) return <ConfigFormPage path={path} label={label} />;

  // ===== 统计分析 =====
  if (path.startsWith("/admin/stats/")) return <StatsPage path={path} label={label} />;

  // ===== 内容管理 =====
  if (path === "/admin/content/notice") return <NoticePage />;
  if (path === "/admin/content/docs") return <DocsPage />;
  if (path === "/admin/content/banner") return <BannerPage />;
  if (path === "/admin/content/links") return <LinksPage />;
  if (path === "/admin/content/site" || path === "/admin/content/page" || path === "/admin/content/news")
    return <ContentListPage path={path} label={label} />;

  // ===== 日志类 =====
  if (path === "/admin/logs/operation" || path === "/admin/rbac/logs") return <OpLogPage />;
  if (path === "/admin/logs/login") return <LoginLogPage />;
  if (path === "/admin/logs/payment" || path === "/admin/payment/logs") return <PaymentLogPage />;
  if (path.startsWith("/admin/logs/")) return <LogPage path={path} label={label} />;

  // ===== 风控规则 / 黑名单 =====
  if (path === "/admin/risk/rules") return <RiskRulePage />;
  if (path === "/admin/risk/blacklist") return <BlacklistPage />;
  if (path === "/admin/risk/monitor") return <RiskMonitorPage />;

  // ===== 优惠券 =====
  if (path === "/admin/marketing/coupon") return <CouponPage />;

  // ===== 管理员列表 =====
  if (path === "/admin/rbac/admins" || path === "/admin/rbac/roles" || path === "/admin/rbac/permissions" || path === "/admin/rbac/dept")
    return <AdminListPage path={path} label={label} />;

  // ===== 工作台子页 =====
  if (path === "/admin/todo") return <TodoPage />;
  if (path === "/admin/shortcuts") return <ShortcutsPage />;
  if (path === "/admin/notice") return <NoticePage readonly />;

  // ===== 真实业务列表 =====
  if (path === "/admin/users") return <UserListPage />;
  if (path === "/admin/merchants") return <MerchantListPage />;
  if (path === "/admin/products") return <ProductListPage />;
  if (path === "/admin/products/reviews") return <ReviewListPage />;
  if (path === "/admin/orders") return <OrderListPage />;
  if (path === "/admin/finance") return <FinanceOverviewPage />;
  if (path === "/admin/finance/income" || path === "/admin/finance/flow") return <IncomePage />;
  if (path === "/admin/finance/fee") return <FeePage />;
  if (path === "/admin/finance/statement" || path === "/admin/finance/invoice") return <FinanceDocPage path={path} label={label} />;
  if (path === "/admin/finance/withdraw/auto") return <AutoWithdrawPage />;
  if (path === "/admin/payment/channels" || path === "/admin/payment/callbacks" || path === "/admin/payment/refund" || path === "/admin/payment/stats" || path === "/admin/payment/test")
    return <PaymentPage path={path} label={label} />;
  if (path === "/admin/ranking/refresh" || path === "/admin/ranking/featured" || path === "/admin/ranking/home")
    return <RankingPage path={path} label={label} />;
  if (path.startsWith("/admin/marketing/")) return <MarketingPage path={path} label={label} />;
  if (path.startsWith("/admin/products/")) return <ProductSubPage path={path} label={label} />;
  if (path.startsWith("/admin/orders/")) return <OrderSubPage path={path} label={label} />;
  if (path.startsWith("/admin/users/")) return <UserSubPage path={path} label={label} />;
  if (path.startsWith("/admin/merchants/")) return <MerchantSubPage path={path} label={label} />;

  // ===== 默认通用列表 =====
  return <DefaultListPage label={label} />;
}

// ============ 默认通用列表 ============
function DefaultListPage({ label }: { label: string }) {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const allRows = useMemo(() => genRows(label, 28), [label]);
  const filtered = allRows.filter((r) => (keyword ? r.name.toLowerCase().includes(keyword.toLowerCase()) : true) && (status === "all" || r.status === status));
  const pageSize = 10;
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(page, pages);
  const rows = filtered.slice((cur - 1) * pageSize, cur * pageSize);

  const columns: Column<MockRow>[] = [
    { key: "id", title: "编号", render: (r) => <span className="font-mono text-xs text-ink-500">{r.id.slice(-8)}</span> },
    { key: "name", title: label + "名称", render: (r) => <span className="font-medium text-ink-800">{r.name}</span> },
    { key: "category", title: "分类", render: (r) => r.category ? <Badge tone="brand">{r.category}</Badge> : "-" },
    { key: "amount", title: "金额", align: "right", render: (r) => r.amount ? <span className="font-mono tabular">{money(r.amount)}</span> : "-" },
    { key: "count", title: "数量", align: "right", render: (r) => r.count !== undefined ? <span className="font-mono tabular">{num(r.count)}</span> : "-" },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "创建时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: () => (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm"><Eye size={13} /></button>
        <button className="btn-ghost btn-sm"><Edit3 size={13} /></button>
        <button className="btn-ghost btn-sm text-danger"><Trash2 size={13} /></button>
      </div>
    ) },
  ];

  return (
    <>
      <div className="card p-4">
        <FilterBar>
          <SearchInput value={keyword} onChange={(v) => { setKeyword(v); setPage(1); }} placeholder={`搜索${label}...`} className="w-64" />
          <Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[
            { label: "全部状态", value: "all" },
            { label: "正常", value: "active" },
            { label: "待处理", value: "pending" },
            { label: "已通过", value: "approved" },
          ]} />
          <div className="flex-1" />
          <button className="btn-primary btn-sm"><Plus size={14} /> 新增</button>
          <button className="btn-secondary btn-sm"><Download size={14} /> 导出</button>
        </FilterBar>
      </div>
      <DataTable columns={columns} rows={rows} empty={`暂无${label}数据`} />
      <Pagination page={cur} pages={pages} total={total} pageSize={pageSize} onChange={setPage} />
    </>
  );
}

// ============ 配置表单页 ============
function ConfigFormPage({ path, label }: { path: string; label: string }) {
  const toast = useToast();
  const cfg = adminService.config();
  const [form, setForm] = useState<Record<string, string>>({
    siteName: cfg.siteName || "",
    siteUrl: cfg.siteUrl || "",
    icp: cfg.icp || "",
    commission: String(cfg.commission ?? ""),
    autoWithdrawLimit: String(cfg.autoWithdrawLimit ?? ""),
    depositAmount: String(cfg.depositAmount ?? ""),
    customerService: cfg.customerService || "",
    description: cfg.description || "",
    keywords: cfg.keywords || "",
    registerEnabled: cfg.registerEnabled ? "true" : "false",
    remark: "",
  });
  const set = (k: string, v: string) => setForm((s) => ({ ...s, [k]: v }));

  const fields = formFields(path);

  const onSave = () => {
    adminService.updateConfig({
      siteName: form.siteName || undefined,
      siteUrl: form.siteUrl || undefined,
      icp: form.icp || undefined,
      commission: Number(form.commission) || undefined,
      autoWithdrawLimit: Number(form.autoWithdrawLimit) || undefined,
      depositAmount: Number(form.depositAmount) || undefined,
      customerService: form.customerService || undefined,
      description: form.description || undefined,
      keywords: form.keywords || undefined,
      registerEnabled: form.registerEnabled === "true",
    } as Record<string, unknown> as Parameters<typeof adminService.updateConfig>[0]);
    adminService.log("更新配置", path, label);
    toast.success(`${label}已保存`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="card p-5 lg:col-span-2">
        <h3 className="section-title text-base mb-4">{label}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <Field key={f.key} label={f.label} hint={f.hint} required={f.required} className={f.full ? "sm:col-span-2" : ""}>
              {f.type === "textarea" ? (
                <textarea className="input min-h-[96px]" value={form[f.key] || ""} onChange={(e) => set(f.key, e.target.value)} placeholder={`请输入${f.label}`} />
              ) : f.type === "select" ? (
                <Select value={form[f.key] || ""} onChange={(v) => set(f.key, v)} options={f.options || []} />
              ) : (
                <input className="input" type={f.type === "number" ? "number" : "text"} value={form[f.key] || ""} onChange={(e) => set(f.key, e.target.value)} placeholder={`请输入${f.label}`} />
              )}
            </Field>
          ))}
        </div>
        <div className="mt-5 pt-4 border-t border-ink-100 flex justify-end gap-2">
          <button className="btn-secondary"><RefreshCw size={14} /> 重置</button>
          <button className="btn-primary" onClick={onSave}><Save size={14} /> 保存配置</button>
        </div>
      </div>
      <div className="card p-5">
        <h3 className="section-title text-base mb-3">配置说明</h3>
        <p className="text-xs text-ink-500 leading-relaxed">
          当前页面为 <span className="font-medium text-ink-700">{label}</span> 配置入口。修改完成后点击「保存配置」即时生效,
          所有变更将记录至操作日志,可在「日志管理 - 操作日志」中追溯。
        </p>
        <div className="mt-4 space-y-2 text-xs text-ink-500">
          <div className="flex justify-between"><span>配置路径</span><span className="font-mono text-ink-700">{path}</span></div>
          <div className="flex justify-between"><span>更新时间</span><span className="font-mono text-ink-700">{fmtDate(Date.now())}</span></div>
          <div className="flex justify-between"><span>操作员</span><span className="text-ink-700">{adminService.current()?.name || "系统"}</span></div>
        </div>
      </div>
    </div>
  );
}

function formFields(path: string): { key: string; label: string; type: "text" | "number" | "textarea" | "select"; required?: boolean; hint?: string; full?: boolean; options?: { label: string; value: string }[] }[] {
  const boolOpts = [{ label: "开启", value: "true" }, { label: "关闭", value: "false" }];
  if (path === "/admin/system/basic" || path === "/admin/system/info")
    return [
      { key: "siteName", label: "站点名称", type: "text", required: true },
      { key: "siteUrl", label: "站点地址", type: "text", required: true },
      { key: "icp", label: "ICP 备案号", type: "text" },
      { key: "customerService", label: "客服联系方式", type: "text" },
      { key: "description", label: "站点描述", type: "textarea", full: true },
      { key: "keywords", label: "SEO 关键词", type: "textarea", full: true },
      { key: "registerEnabled", label: "开放注册", type: "select", options: boolOpts },
    ];
  if (path === "/admin/system/upload")
    return [
      { key: "limit", label: "单文件上限(MB)", type: "number" },
      { key: "bucket", label: "存储 Bucket", type: "text" },
      { key: "endpoint", label: "存储 Endpoint", type: "text", full: true },
      { key: "allowed", label: "允许的扩展名", type: "textarea", full: true, hint: "逗号分隔,如 jpg,png,gif" },
    ];
  if (path.startsWith("/admin/security/"))
    return [
      { key: "enabled", label: "是否启用", type: "select", options: boolOpts },
      { key: "level", label: "安全等级", type: "select", options: [{ label: "低", value: "low" }, { label: "中", value: "mid" }, { label: "高", value: "high" }] },
      { key: "remark", label: "备注说明", type: "textarea", full: true },
    ];
  return [
    { key: "title", label: "标题", type: "text", required: true },
    { key: "content", label: "内容", type: "textarea", full: true },
    { key: "enabled", label: "是否启用", type: "select", options: boolOpts },
    { key: "remark", label: "备注", type: "text", full: true },
  ];
}

// ============ 统计分析页 ============
function StatsPage({ path, label }: { path: string; label: string }) {
  const stats = adminService.dashboard();
  const barData = stats.orderTrend.map((d) => ({ label: d.date, value: d.value }));
  const lineData = stats.amountTrend.map((d) => ({ label: d.date, value: d.value }));
  const rows = genRows(label, 8);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "维度", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "count", title: "数量", align: "right", render: (r) => <span className="font-mono tabular">{num(r.count || 0)}</span> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "status", title: "趋势", render: () => <Badge tone="success">▲ 上升</Badge> },
    { key: "createdAt", title: "统计时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt, false)}</span> },
  ];
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="交易总额" value={money(stats.totalAmount)} icon={<RefreshCw size={20} />} tone="brand" />
        <StatCard title="订单总量" value={num(stats.totalOrders)} icon={<RefreshCw size={20} />} tone="success" />
        <StatCard title="商户数" value={num(stats.totalMerchants)} icon={<RefreshCw size={20} />} tone="gold" />
        <StatCard title="商品数" value={num(stats.totalProducts)} icon={<RefreshCw size={20} />} tone="warning" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="card p-5">
          <h3 className="section-title text-base mb-3">{label} · 金额趋势</h3>
          <LineChart data={lineData} height={220} />
        </div>
        <div className="card p-5">
          <h3 className="section-title text-base mb-3">{label} · 数量分布</h3>
          <BarChart data={barData} height={220} color="#C8A24B" valueFormatter={(v) => num(v)} />
        </div>
      </div>
      <div className="mt-4">
        <h3 className="section-title text-base mb-3">明细汇总</h3>
        <DataTable columns={columns} rows={rows} />
      </div>
    </>
  );
}

// ============ 公告管理 ============
function NoticePage({ readonly = false }: { readonly?: boolean }) {
  const toast = useToast();
  const [rows, setRows] = useState(contentService.allNotices());
  const [editing, setEditing] = useState<null | { id?: string; title: string; content: string; type: "system" | "merchant" | "user"; status: "draft" | "published" }>(null);
  const columns: Column<typeof rows[number]>[] = [
    { key: "title", title: "标题", render: (r) => <span className="font-medium text-ink-800">{r.title}</span> },
    { key: "type", title: "类型", render: (r) => <Badge tone={r.type === "system" ? "danger" : r.type === "merchant" ? "brand" : "info"}>{r.type === "system" ? "系统" : r.type === "merchant" ? "商户" : "用户"}</Badge> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "发布时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: (r) => !readonly && (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm" onClick={() => setEditing({ id: r.id, title: r.title, content: r.content, type: r.type, status: r.status })}><Edit3 size={13} /></button>
        <button className="btn-ghost btn-sm text-danger" onClick={() => { contentService.removeNotice(r.id); setRows(contentService.allNotices()); toast.success("已删除"); }}><Trash2 size={13} /></button>
      </div>
    ) },
  ];
  return (
    <>
      {!readonly && (
        <div className="card p-4 mb-4">
          <FilterBar>
            <div className="flex-1" />
            <button className="btn-primary btn-sm" onClick={() => setEditing({ title: "", content: "", type: "system", status: "published" })}><Plus size={14} /> 新建公告</button>
          </FilterBar>
        </div>
      )}
      <DataTable columns={columns} rows={rows} empty="暂无公告" />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "编辑公告" : "新建公告"} footer={
        <>
          <button className="btn-secondary" onClick={() => setEditing(null)}>取消</button>
          <button className="btn-primary" onClick={() => {
            if (!editing) return;
            contentService.saveNotice(editing);
            setRows(contentService.allNotices());
            adminService.log(editing.id ? "编辑公告" : "新建公告", editing.id || "-", editing.title);
            toast.success("已保存");
            setEditing(null);
          }}><Save size={14} /> 保存</button>
        </>
      }>
        {editing && (
          <div className="space-y-3">
            <Field label="标题" required><input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <Field label="类型">
              <Select value={editing.type} onChange={(v) => setEditing({ ...editing, type: v as "system" | "merchant" | "user" })} options={[{ label: "系统", value: "system" }, { label: "商户", value: "merchant" }, { label: "用户", value: "user" }]} />
            </Field>
            <Field label="状态">
              <Select value={editing.status} onChange={(v) => setEditing({ ...editing, status: v as "draft" | "published" })} options={[{ label: "已发布", value: "published" }, { label: "草稿", value: "draft" }]} />
            </Field>
            <Field label="内容" required><textarea className="input min-h-[120px]" value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}

// ============ 文档管理 ============
function DocsPage() {
  const toast = useToast();
  const [rows, setRows] = useState(contentService.docs());
  const [editing, setEditing] = useState<null | { id?: string; title: string; slug: string; category: string; content: string }>(null);
  const columns: Column<typeof rows[number]>[] = [
    { key: "title", title: "标题", render: (r) => <Link to={`/docs/${r.slug}`} className="link font-medium">{r.title}</Link> },
    { key: "slug", title: "路径", render: (r) => <span className="font-mono text-xs text-ink-500">/docs/{r.slug}</span> },
    { key: "category", title: "分类", render: (r) => <Badge tone="neutral">{r.category}</Badge> },
    { key: "createdAt", title: "创建时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: (r) => (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm" onClick={() => setEditing({ id: r.id, title: r.title, slug: r.slug, category: r.category, content: r.content })}><Edit3 size={13} /></button>
        <button className="btn-ghost btn-sm text-danger" onClick={() => { contentService.removeDoc(r.id); setRows(contentService.docs()); toast.success("已删除"); }}><Trash2 size={13} /></button>
      </div>
    ) },
  ];
  return (
    <>
      <div className="card p-4 mb-4">
        <FilterBar><div className="flex-1" /><button className="btn-primary btn-sm" onClick={() => setEditing({ title: "", slug: "", category: "帮助", content: "" })}><Plus size={14} /> 新建文档</button></FilterBar>
      </div>
      <DataTable columns={columns} rows={rows} empty="暂无文档" />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "编辑文档" : "新建文档"} footer={
        <>
          <button className="btn-secondary" onClick={() => setEditing(null)}>取消</button>
          <button className="btn-primary" onClick={() => { if (!editing) return; contentService.saveDoc(editing); setRows(contentService.docs()); adminService.log("保存文档", editing.id || "-", editing.title); toast.success("已保存"); setEditing(null); }}><Save size={14} /> 保存</button>
        </>
      }>
        {editing && (
          <div className="space-y-3">
            <Field label="标题" required><input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <Field label="路径标识" hint="如 about、help"><input className="input" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></Field>
            <Field label="分类"><input className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></Field>
            <Field label="正文" required><textarea className="input min-h-[140px]" value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}

// ============ 轮播图 ============
function BannerPage() {
  const toast = useToast();
  const [rows, setRows] = useState(contentService.allBanners());
  const [editing, setEditing] = useState<null | { id?: string; title: string; image: string; link: string; sort: number; enabled: boolean }>(null);
  const columns: Column<typeof rows[number]>[] = [
    { key: "title", title: "标题", render: (r) => <span className="font-medium">{r.title}</span> },
    { key: "image", title: "图片", render: (r) => <span className="text-xs text-ink-400 font-mono">{r.image || "(未设置)"}</span> },
    { key: "link", title: "链接", render: (r) => <span className="font-mono text-xs text-ink-500">{r.link}</span> },
    { key: "sort", title: "排序", align: "right", render: (r) => <span className="font-mono tabular">{r.sort}</span> },
    { key: "enabled", title: "状态", render: (r) => <StatusBadge status={r.enabled ? "active" : "disabled"} /> },
    { key: "actions", title: "操作", render: (r) => (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm" onClick={() => setEditing({ ...r })}><Edit3 size={13} /></button>
        <button className="btn-ghost btn-sm text-danger" onClick={() => { contentService.removeBanner(r.id); setRows(contentService.allBanners()); toast.success("已删除"); }}><Trash2 size={13} /></button>
      </div>
    ) },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><div className="flex-1" /><button className="btn-primary btn-sm" onClick={() => setEditing({ title: "", image: "", link: "/", sort: 0, enabled: true })}><Plus size={14} /> 新建轮播</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} empty="暂无轮播图" />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "编辑轮播" : "新建轮播"} footer={
        <>
          <button className="btn-secondary" onClick={() => setEditing(null)}>取消</button>
          <button className="btn-primary" onClick={() => { if (!editing) return; contentService.saveBanner(editing); setRows(contentService.allBanners()); adminService.log("保存轮播", editing.id || "-", editing.title); toast.success("已保存"); setEditing(null); }}><Save size={14} /> 保存</button>
        </>
      }>
        {editing && (
          <div className="space-y-3">
            <Field label="标题" required><input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <Field label="图片地址"><input className="input" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></Field>
            <Field label="跳转链接"><input className="input" value={editing.link} onChange={(e) => setEditing({ ...editing, link: e.target.value })} /></Field>
            <Field label="排序"><input className="input" type="number" value={editing.sort} onChange={(e) => setEditing({ ...editing, sort: Number(e.target.value) })} /></Field>
            <Field label="启用">
              <Select value={editing.enabled ? "1" : "0"} onChange={(v) => setEditing({ ...editing, enabled: v === "1" })} options={[{ label: "启用", value: "1" }, { label: "停用", value: "0" }]} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}

// ============ 友情链接 ============
function LinksPage() {
  const toast = useToast();
  const [rows, setRows] = useState(contentService.links());
  const [editing, setEditing] = useState<null | { id?: string; name: string; url: string; sort: number }>(null);
  const columns: Column<typeof rows[number]>[] = [
    { key: "name", title: "名称", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "url", title: "地址", render: (r) => <a href={r.url} target="_blank" rel="noreferrer" className="link font-mono text-xs">{r.url}</a> },
    { key: "sort", title: "排序", align: "right", render: (r) => <span className="font-mono tabular">{r.sort}</span> },
    { key: "actions", title: "操作", render: (r) => (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm" onClick={() => setEditing({ ...r })}><Edit3 size={13} /></button>
        <button className="btn-ghost btn-sm text-danger" onClick={() => { contentService.removeLink(r.id); setRows(contentService.links()); toast.success("已删除"); }}><Trash2 size={13} /></button>
      </div>
    ) },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><div className="flex-1" /><button className="btn-primary btn-sm" onClick={() => setEditing({ name: "", url: "https://", sort: 0 })}><Plus size={14} /> 新建链接</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} empty="暂无友链" />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "编辑链接" : "新建链接"} footer={
        <>
          <button className="btn-secondary" onClick={() => setEditing(null)}>取消</button>
          <button className="btn-primary" onClick={() => { if (!editing) return; contentService.saveLink(editing); setRows(contentService.links()); adminService.log("保存友链", editing.id || "-", editing.name); toast.success("已保存"); setEditing(null); }}><Save size={14} /> 保存</button>
        </>
      }>
        {editing && (
          <div className="space-y-3">
            <Field label="名称" required><input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="地址" required><input className="input" value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} /></Field>
            <Field label="排序"><input className="input" type="number" value={editing.sort} onChange={(e) => setEditing({ ...editing, sort: Number(e.target.value) })} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}

function ContentListPage({ path, label }: { path: string; label: string }) {
  const rows = useMemo(() => genRows(label, 8), [label]);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "标题", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "category", title: "分类", render: (r) => <Badge tone="brand">{r.category}</Badge> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "更新时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: () => <button className="btn-ghost btn-sm"><Edit3 size={13} /></button> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder="搜索内容..." className="w-64" /><div className="flex-1" /><button className="btn-primary btn-sm"><Plus size={14} /> 新增</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
      <p className="text-xs text-ink-400 mt-2">路径:{path}</p>
    </>
  );
}

// ============ 操作日志 ============
function OpLogPage() {
  const rows = adminService.opLogs().slice(0, 50);
  const columns: Column<typeof rows[number]>[] = [
    { key: "adminName", title: "操作员", render: (r) => <span className="font-medium">{r.adminName}</span> },
    { key: "action", title: "操作", render: (r) => <Badge tone="brand">{r.action}</Badge> },
    { key: "target", title: "对象", render: (r) => <span className="font-mono text-xs text-ink-500">{r.target}</span> },
    { key: "detail", title: "详情", render: (r) => <span className="text-xs text-ink-600">{r.detail || "-"}</span> },
    { key: "ip", title: "IP", render: (r) => <span className="font-mono text-xs">{r.ip}</span> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder="搜索操作/对象..." className="w-64" /><Select value="all" onChange={() => {}} options={[{ label: "全部操作", value: "all" }]} /></FilterBar></div>
      {rows.length === 0 ? <div className="card"><EmptyState title="暂无操作日志" hint="管理员的操作将自动记录于此" /></div> : <DataTable columns={columns} rows={rows} />}
    </>
  );
}

// ============ 登录日志 ============
function LoginLogPage() {
  const rows = adminService.loginLogs().slice(0, 50);
  const columns: Column<typeof rows[number]>[] = [
    { key: "account", title: "账号", render: (r) => <span className="font-medium">{r.account}</span> },
    { key: "role", title: "角色", render: (r) => <Badge tone="neutral">{r.role}</Badge> },
    { key: "ip", title: "IP", render: (r) => <span className="font-mono text-xs">{r.ip}</span> },
    { key: "ua", title: "User-Agent", render: (r) => <span className="text-xs text-ink-500 truncate max-w-[260px] inline-block align-middle">{r.ua}</span> },
    { key: "success", title: "结果", render: (r) => <Badge tone={r.success ? "success" : "danger"}>{r.success ? "成功" : "失败"}</Badge> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder="搜索账号/IP..." className="w-64" /></FilterBar></div>
      {rows.length === 0 ? <div className="card"><EmptyState title="暂无登录日志" /></div> : <DataTable columns={columns} rows={rows} />}
    </>
  );
}

// ============ 支付日志 ============
function PaymentLogPage() {
  const rows = yipayService.paymentLogs().slice(0, 50);
  const columns: Column<typeof rows[number]>[] = [
    { key: "orderNo", title: "订单号", render: (r) => <span className="font-mono text-xs">{r.orderNo}</span> },
    { key: "channel", title: "通道", render: (r) => <Badge tone="info">{r.channel}</Badge> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount)}</span> },
    { key: "status", title: "状态", render: (r) => <Badge tone={r.status === "success" ? "success" : r.status === "failed" ? "danger" : "info"}>{r.status}</Badge> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder="搜索订单号..." className="w-64" /></FilterBar></div>
      {rows.length === 0 ? <div className="card"><EmptyState title="暂无支付日志" hint="交易发生后将自动记录" /></div> : <DataTable columns={columns} rows={rows} />}
    </>
  );
}

function LogPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 12);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "事件", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "operator", title: "来源", render: (r) => <span className="text-xs">{r.operator}</span> },
    { key: "ip", title: "IP", render: (r) => <span className="font-mono text-xs">{r.ip}</span> },
    { key: "remark", title: "备注", render: (r) => <span className="text-xs text-ink-500">{r.remark || "-"}</span> },
    { key: "status", title: "级别", render: (r) => <Badge tone={r.status === "active" ? "success" : "warning"}>{r.status === "active" ? "INFO" : "WARN"}</Badge> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder="搜索日志..." className="w-64" /><Select value="all" onChange={() => {}} options={[{ label: "全部级别", value: "all" }, { label: "INFO", value: "info" }, { label: "WARN", value: "warn" }]} /></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

// ============ 风控规则 ============
function RiskRulePage() {
  const toast = useToast();
  const [rows, setRows] = useState(adminService.riskRules());
  const [editing, setEditing] = useState<null | { id?: string; name: string; type: "ip_freq" | "device" | "amount" | "time"; threshold: string; action: "block" | "review" | "warn"; enabled: boolean }>(null);
  const columns: Column<typeof rows[number]>[] = [
    { key: "name", title: "规则名称", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "type", title: "类型", render: (r) => <Badge tone="info">{r.type}</Badge> },
    { key: "threshold", title: "阈值", render: (r) => <span className="font-mono text-xs">{r.threshold}</span> },
    { key: "action", title: "动作", render: (r) => <Badge tone={r.action === "block" ? "danger" : r.action === "review" ? "warning" : "neutral"}>{r.action === "block" ? "拦截" : r.action === "review" ? "审核" : "警告"}</Badge> },
    { key: "enabled", title: "状态", render: (r) => <StatusBadge status={r.enabled ? "active" : "disabled"} /> },
    { key: "actions", title: "操作", render: (r) => (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm" onClick={() => setEditing({ ...r })}><Edit3 size={13} /></button>
        <button className="btn-ghost btn-sm text-danger" onClick={() => { adminService.removeRiskRule(r.id); setRows(adminService.riskRules()); toast.success("已删除"); }}><Trash2 size={13} /></button>
      </div>
    ) },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><div className="flex-1" /><button className="btn-primary btn-sm" onClick={() => setEditing({ name: "", type: "ip_freq", threshold: "", action: "warn", enabled: true })}><Plus size={14} /> 新增规则</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} empty="暂无风控规则" />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "编辑规则" : "新增规则"} footer={
        <>
          <button className="btn-secondary" onClick={() => setEditing(null)}>取消</button>
          <button className="btn-primary" onClick={() => { if (!editing) return; adminService.saveRiskRule(editing); setRows(adminService.riskRules()); adminService.log("保存风控规则", editing.id || "-", editing.name); toast.success("已保存"); setEditing(null); }}><Save size={14} /> 保存</button>
        </>
      }>
        {editing && (
          <div className="space-y-3">
            <Field label="规则名称" required><input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="类型">
              <Select value={editing.type} onChange={(v) => setEditing({ ...editing, type: v as "ip_freq" | "device" | "amount" | "time" })} options={[{ label: "IP 频次", value: "ip_freq" }, { label: "设备指纹", value: "device" }, { label: "金额", value: "amount" }, { label: "时段", value: "time" }]} />
            </Field>
            <Field label="阈值"><input className="input" value={editing.threshold} onChange={(e) => setEditing({ ...editing, threshold: e.target.value })} /></Field>
            <Field label="动作">
              <Select value={editing.action} onChange={(v) => setEditing({ ...editing, action: v as "block" | "review" | "warn" })} options={[{ label: "拦截", value: "block" }, { label: "审核", value: "review" }, { label: "警告", value: "warn" }]} />
            </Field>
            <Field label="启用">
              <Select value={editing.enabled ? "1" : "0"} onChange={(v) => setEditing({ ...editing, enabled: v === "1" })} options={[{ label: "启用", value: "1" }, { label: "停用", value: "0" }]} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}

// ============ 黑名单 ============
function BlacklistPage() {
  const toast = useToast();
  const [rows, setRows] = useState(adminService.blacklist());
  const [adding, setAdding] = useState<null | { type: "ip" | "account" | "device"; value: string; reason: string }>(null);
  const columns: Column<typeof rows[number]>[] = [
    { key: "type", title: "类型", render: (r) => <Badge tone={r.type === "ip" ? "warning" : r.type === "account" ? "danger" : "neutral"}>{r.type === "ip" ? "IP" : r.type === "account" ? "账号" : "设备"}</Badge> },
    { key: "value", title: "值", render: (r) => <span className="font-mono text-xs">{r.value}</span> },
    { key: "reason", title: "原因", render: (r) => <span className="text-xs text-ink-600">{r.reason}</span> },
    { key: "createdAt", title: "加入时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: (r) => <button className="btn-ghost btn-sm text-danger" onClick={() => { adminService.removeBlacklist(r.id); setRows(adminService.blacklist()); toast.success("已移出"); }}><Trash2 size={13} /></button> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><div className="flex-1" /><button className="btn-primary btn-sm" onClick={() => setAdding({ type: "ip", value: "", reason: "" })}><Plus size={14} /> 加入黑名单</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} empty="黑名单为空" />
      <Modal open={!!adding} onClose={() => setAdding(null)} title="加入黑名单" footer={
        <>
          <button className="btn-secondary" onClick={() => setAdding(null)}>取消</button>
          <button className="btn-primary" onClick={() => { if (!adding || !adding.value) return; adminService.addBlacklist(adding); setRows(adminService.blacklist()); adminService.log("加入黑名单", adding.type, adding.value); toast.success("已加入"); setAdding(null); }}><Save size={14} /> 确认</button>
        </>
      }>
        {adding && (
          <div className="space-y-3">
            <Field label="类型">
              <Select value={adding.type} onChange={(v) => setAdding({ ...adding, type: v as "ip" | "account" | "device" })} options={[{ label: "IP", value: "ip" }, { label: "账号", value: "account" }, { label: "设备", value: "device" }]} />
            </Field>
            <Field label="值" required><input className="input" value={adding.value} onChange={(e) => setAdding({ ...adding, value: e.target.value })} /></Field>
            <Field label="原因"><input className="input" value={adding.reason} onChange={(e) => setAdding({ ...adding, reason: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}

function RiskMonitorPage() {
  const rows = genRows("异常事件", 10);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "事件", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "ip", title: "IP", render: (r) => <span className="font-mono text-xs">{r.ip}</span> },
    { key: "count", title: "触发次数", align: "right", render: (r) => <span className="font-mono tabular text-danger">{num(r.count || 0)}</span> },
    { key: "status", title: "处置", render: (r) => <Badge tone="warning">{r.status === "active" ? "已拦截" : "观察中"}</Badge> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fromNow(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <StatCard title="今日拦截" value={num(rows.length)} tone="danger" icon={<ShieldAlert size={20} />} />
        <StatCard title="观察中" value={num(3)} tone="warning" icon={<ShieldAlert size={20} />} />
        <StatCard title="规则命中" value={num(rows.length * 2)} tone="brand" icon={<ShieldAlert size={20} />} />
      </div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

// ============ 优惠券 ============
function CouponPage() {
  const toast = useToast();
  const [rows, setRows] = useState(adminService.coupons());
  const [editing, setEditing] = useState<null | { id?: string; name: string; type: "amount" | "percent"; value: number; minSpend: number; total: number; startAt: number; endAt: number; status: "active" | "expired" | "disabled" }>(null);
  const columns: Column<typeof rows[number]>[] = [
    { key: "name", title: "名称", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "type", title: "类型", render: (r) => <Badge tone={r.type === "amount" ? "brand" : "gold"}>{r.type === "amount" ? "满减" : "折扣"}</Badge> },
    { key: "value", title: "面额", align: "right", render: (r) => <span className="font-mono tabular">{r.type === "amount" ? money(r.value) : r.value + "%"}</span> },
    { key: "used", title: "已领/总量", align: "right", render: (r) => <span className="font-mono tabular">{num(r.used)}/{num(r.total)}</span> },
    { key: "endAt", title: "有效期", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.startAt, false)} ~ {fmtDate(r.endAt, false)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "actions", title: "操作", render: (r) => (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm" onClick={() => setEditing({ ...r })}><Edit3 size={13} /></button>
        <button className="btn-ghost btn-sm text-danger" onClick={() => { adminService.removeCoupon(r.id); setRows(adminService.coupons()); toast.success("已删除"); }}><Trash2 size={13} /></button>
      </div>
    ) },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><div className="flex-1" /><button className="btn-primary btn-sm" onClick={() => setEditing({ name: "", type: "amount", value: 5, minSpend: 0, total: 100, startAt: Date.now(), endAt: Date.now() + 30 * 86400000, status: "active" })}><Plus size={14} /> 新建优惠券</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} empty="暂无优惠券" />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "编辑优惠券" : "新建优惠券"} footer={
        <>
          <button className="btn-secondary" onClick={() => setEditing(null)}>取消</button>
          <button className="btn-primary" onClick={() => { if (!editing) return; adminService.saveCoupon(editing); setRows(adminService.coupons()); adminService.log("保存优惠券", editing.id || "-", editing.name); toast.success("已保存"); setEditing(null); }}><Save size={14} /> 保存</button>
        </>
      }>
        {editing && (
          <div className="space-y-3">
            <Field label="名称" required><input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="类型">
              <Select value={editing.type} onChange={(v) => setEditing({ ...editing, type: v as "amount" | "percent" })} options={[{ label: "满减券", value: "amount" }, { label: "折扣券", value: "percent" }]} />
            </Field>
            <Field label={editing.type === "amount" ? "面额(元)" : "折扣(%)"}>
              <input className="input" type="number" value={editing.value} onChange={(e) => setEditing({ ...editing, value: Number(e.target.value) })} />
            </Field>
            <Field label="门槛(元)"><input className="input" type="number" value={editing.minSpend} onChange={(e) => setEditing({ ...editing, minSpend: Number(e.target.value) })} /></Field>
            <Field label="发行总量"><input className="input" type="number" value={editing.total} onChange={(e) => setEditing({ ...editing, total: Number(e.target.value) })} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}

// ============ 管理员列表 ============
function AdminListPage({ path, label }: { path: string; label: string }) {
  const rows = adminService.listAdmins();
  const columns: Column<typeof rows[number]>[] = [
    { key: "name", title: "姓名", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "account", title: "账号", render: (r) => <span className="font-mono text-xs">{r.account}</span> },
    { key: "role", title: "角色", render: (r) => <Badge tone={r.role === "super" ? "danger" : "brand"}>{r.role === "super" ? "超级管理员" : r.role === "finance" ? "财务" : r.role === "audit" ? "审核" : r.role === "operation" ? "运营" : "客服"}</Badge> },
    { key: "permissions", title: "权限", render: (r) => <span className="text-xs text-ink-500">{r.permissions.includes("*") ? "全部权限" : r.permissions.length + " 项"}</span> },
    { key: "lastLoginAt", title: "最近登录", render: (r) => <span className="text-xs text-ink-500">{r.lastLoginAt ? fmtDate(r.lastLoginAt) : "从未"}</span> },
    { key: "createdAt", title: "创建时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder="搜索管理员..." className="w-64" /><div className="flex-1" /><button className="btn-primary btn-sm"><Plus size={14} /> 新增管理员</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} empty="暂无管理员" />
      <p className="text-xs text-ink-400 mt-2">当前页面:{label} · {path}</p>
    </>
  );
}

// ============ 待办 / 快捷入口 ============
function TodoPage() {
  const d = adminService.dashboard();
  const todos = [
    { label: "待审核商户", value: d.pendingMerchants, link: "/admin/merchants/audit" },
    { label: "待审核提现", value: d.pendingWithdraws, link: "/admin/finance/withdraw" },
    { label: "待审核商品", value: d.pendingProducts, link: "/admin/products/audit" },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {todos.map((t) => (
        <Link key={t.label} to={t.link} className="card card-hover p-5">
          <p className="text-xs text-ink-500">{t.label}</p>
          <p className="mt-2 font-mono text-3xl text-ink-900 font-semibold tabular">{t.value}</p>
          <p className="mt-2 link text-xs">前往处理 →</p>
        </Link>
      ))}
    </div>
  );
}

function ShortcutsPage() {
  const shortcuts = [
    { label: "用户管理", link: "/admin/users", icon: Megaphone },
    { label: "商户审核", link: "/admin/merchants/audit", icon: FileText },
    { label: "提现审核", link: "/admin/finance/withdraw", icon: ImageIcon },
    { label: "易支付配置", link: "/admin/payment/yipay", icon: Link2 },
    { label: "风控规则", link: "/admin/risk/rules", icon: ShieldAlert },
    { label: "优惠券", link: "/admin/marketing/coupon", icon: Ticket },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {shortcuts.map((s) => (
        <Link key={s.label} to={s.link} className="card card-hover p-5 flex flex-col items-center text-center">
          <div className="w-10 h-10 rounded bg-brand-50 text-brand-500 flex items-center justify-center mb-2"><s.icon size={20} /></div>
          <p className="text-sm font-medium text-ink-800">{s.label}</p>
        </Link>
      ))}
    </div>
  );
}

// ============ 真实业务列表 ============
function UserListPage() {
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const all = adminService.listUsers();
  const filtered = all.filter((u) => (keyword ? (u.account + u.nickname).toLowerCase().includes(keyword.toLowerCase()) : true));
  const pageSize = 10;
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(page, pages);
  const rows = filtered.slice((cur - 1) * pageSize, cur * pageSize);
  const columns: Column<typeof rows[number]>[] = [
    { key: "account", title: "账号", render: (r) => <Link to={`/admin/users/${r.id}`} className="link font-medium">{r.account}</Link> },
    { key: "nickname", title: "昵称", render: (r) => r.nickname },
    { key: "role", title: "角色", render: (r) => <Badge tone={r.role === "merchant" ? "brand" : "neutral"}>{r.role === "merchant" ? "商户" : r.role === "admin" ? "管理员" : "用户"}</Badge> },
    { key: "level", title: "等级", align: "right", render: (r) => <span className="font-mono tabular">Lv.{r.level}</span> },
    { key: "verified", title: "实名", render: (r) => <Badge tone={r.verified ? "success" : "neutral"}>{r.verified ? "已认证" : "未认证"}</Badge> },
    { key: "balance", title: "余额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.balance)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "注册时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value={keyword} onChange={(v) => { setKeyword(v); setPage(1); }} placeholder="搜索账号/昵称..." className="w-64" /><div className="flex-1" /><button className="btn-primary btn-sm"><Plus size={14} /> 新增用户</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} empty="暂无用户" onRowClick={(r) => { window.location.hash = `/admin/users/${r.id}`; }} />
      <Pagination page={cur} pages={pages} total={total} pageSize={pageSize} onChange={setPage} />
    </>
  );
}

function MerchantListPage() {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [page, setPage] = useState(1);
  const paged = merchantService.list({ keyword, status: status as "all", page, pageSize: 10 });
  const columns: Column<typeof paged.rows[number]>[] = [
    { key: "name", title: "商户", render: (r) => <Link to={`/admin/merchants/${r.id}`} className="link font-medium">{r.name}</Link> },
    { key: "code", title: "店铺码", render: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "type", title: "类型", render: (r) => <Badge tone={r.type === "enterprise" ? "brand" : "neutral"}>{r.type === "enterprise" ? "企业" : "个人"}</Badge> },
    { key: "level", title: "等级", align: "right", render: (r) => <span className="font-mono tabular">Lv.{r.level}</span> },
    { key: "totalAmount", title: "成交额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.totalAmount)}</span> },
    { key: "rating", title: "评分", align: "right", render: (r) => <span className="font-mono tabular">{r.rating.toFixed(1)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "入驻时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar>
        <SearchInput value={keyword} onChange={(v) => { setKeyword(v); setPage(1); }} placeholder="搜索商户名/码..." className="w-64" />
        <Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ label: "全部状态", value: "all" }, { label: "已通过", value: "approved" }, { label: "待审核", value: "pending" }, { label: "已封禁", value: "banned" }]} />
        <div className="flex-1" />
      </FilterBar></div>
      <DataTable columns={columns} rows={paged.rows} empty="暂无商户" />
      <Pagination page={paged.page} pages={paged.pages} total={paged.total} pageSize={paged.pageSize} onChange={setPage} />
    </>
  );
}

function ProductListPage() {
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const paged = productService.list({ keyword, page, pageSize: 10 });
  const merchants = merchantService.all();
  const mName = (id: string) => merchants.find((m) => m.id === id)?.name || id;
  const columns: Column<typeof paged.rows[number]>[] = [
    { key: "name", title: "商品", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "merchantId", title: "商户", render: (r) => <Link to={`/admin/merchants/${r.merchantId}`} className="link text-xs">{mName(r.merchantId)}</Link> },
    { key: "price", title: "价格", align: "right", render: (r) => <span className="font-mono tabular">{money(r.price)}</span> },
    { key: "stock", title: "库存", align: "right", render: (r) => <span className="font-mono tabular">{num(r.stock)}</span> },
    { key: "sold", title: "销量", align: "right", render: (r) => <span className="font-mono tabular">{num(r.sold)}</span> },
    { key: "delivery", title: "发货", render: (r) => <Badge tone={r.delivery === "auto" ? "success" : "warning"}>{r.delivery === "auto" ? "自动" : "手动"}</Badge> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value={keyword} onChange={(v) => { setKeyword(v); setPage(1); }} placeholder="搜索商品..." className="w-64" /><div className="flex-1" /></FilterBar></div>
      <DataTable columns={columns} rows={paged.rows} empty="暂无商品" />
      <Pagination page={paged.page} pages={paged.pages} total={paged.total} pageSize={paged.pageSize} onChange={setPage} />
    </>
  );
}

function ReviewListPage() {
  const rows = productService.reviews().slice(0, 30);
  const columns: Column<typeof rows[number]>[] = [
    { key: "nickname", title: "评价人", render: (r) => <span className="font-medium">{r.nickname}</span> },
    { key: "productId", title: "商品", render: (r) => <span className="font-mono text-xs">{r.productId}</span> },
    { key: "rating", title: "评分", render: (r) => <span className="font-mono tabular">{"★".repeat(r.rating)}{r.rating}.0</span> },
    { key: "content", title: "内容", render: (r) => <span className="text-xs text-ink-600">{r.content}</span> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder="搜索评价..." className="w-64" /></FilterBar></div>
      {rows.length === 0 ? <div className="card"><EmptyState title="暂无评价" /></div> : <DataTable columns={columns} rows={rows} />}
    </>
  );
}

function OrderListPage() {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const paged = orderService.list({ keyword, status: status as "all", page, pageSize: 10 });
  const merchants = merchantService.all();
  const mName = (id: string) => merchants.find((m) => m.id === id)?.name || id.slice(0, 8);
  const columns: Column<typeof paged.rows[number]>[] = [
    { key: "orderNo", title: "订单号", render: (r) => <Link to={`/admin/orders/${r.id}`} className="link font-mono text-xs">{r.orderNo}</Link> },
    { key: "merchantId", title: "商户", render: (r) => <span className="text-xs">{mName(r.merchantId)}</span> },
    { key: "contact", title: "买家联系方式", render: (r) => <span className="font-mono text-xs">{maskSecret(r.contact)}</span> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount)}</span> },
    { key: "payChannel", title: "通道", render: (r) => <Badge tone="info">{r.payChannel}</Badge> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "下单时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar>
        <SearchInput value={keyword} onChange={(v) => { setKeyword(v); setPage(1); }} placeholder="搜索订单号/联系方式..." className="w-64" />
        <Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ label: "全部状态", value: "all" }, { label: "待支付", value: "pending" }, { label: "已支付", value: "paid" }, { label: "已发货", value: "shipped" }, { label: "已退款", value: "refunded" }]} />
      </FilterBar></div>
      <DataTable columns={columns} rows={paged.rows} empty="暂无订单" />
      <Pagination page={paged.page} pages={paged.pages} total={paged.total} pageSize={paged.pageSize} onChange={setPage} />
    </>
  );
}

function FinanceOverviewPage() {
  const d = adminService.dashboard();
  const pending = financeService.pendingCount();
  const merchants = merchantService.all();
  const totalAvailable = merchants.reduce((s, m) => s + financeService.wallet(m.id).available, 0);
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="平台累计交易额" value={money(d.totalAmount)} icon={<RefreshCw size={20} />} tone="brand" />
        <StatCard title="平台手续费收入" value={money(d.platformFee)} icon={<RefreshCw size={20} />} tone="gold" />
        <StatCard title="商户可用余额合计" value={money(totalAvailable)} icon={<RefreshCw size={20} />} tone="success" />
        <StatCard title="待审核提现" value={num(pending)} icon={<RefreshCw size={20} />} tone="warning" />
      </div>
      <div className="card p-5 mt-4">
        <h3 className="section-title text-base mb-3">商户资金概览</h3>
        <DataTable
          columns={[
            { key: "name", title: "商户", render: (m) => <Link to={`/admin/merchants/${m.id}`} className="link">{m.name}</Link> },
            { key: "level", title: "等级", align: "right", render: (m) => <span className="font-mono tabular">Lv.{m.level}</span> },
            { key: "available", title: "可用余额", align: "right", render: (m) => <span className="font-mono tabular">{money(financeService.wallet(m.id).available)}</span> },
            { key: "frozen", title: "冻结", align: "right", render: (m) => <span className="font-mono tabular">{money(financeService.wallet(m.id).frozen)}</span> },
            { key: "total", title: "累计收入", align: "right", render: (m) => <span className="font-mono tabular">{money(financeService.wallet(m.id).total)}</span> },
          ] as Column<typeof merchants[number]>[]}
          rows={merchants.slice(0, 10)}
        />
      </div>
    </>
  );
}

function IncomePage() {
  const [page, setPage] = useState(1);
  const paged = financeService.incomeList(undefined, page, 10);
  const merchants = merchantService.all();
  const mName = (id: string) => merchants.find((m) => m.id === id)?.name || id.slice(0, 8);
  const columns: Column<typeof paged.rows[number]>[] = [
    { key: "id", title: "流水号", render: (r) => <span className="font-mono text-xs">{r.id.slice(-10)}</span> },
    { key: "merchantId", title: "商户", render: (r) => <span className="text-xs">{mName(r.merchantId)}</span> },
    { key: "type", title: "类型", render: (r) => <Badge tone={r.type === "sale" ? "success" : r.type === "refund" ? "danger" : "warning"}>{r.type === "sale" ? "销售" : r.type === "refund" ? "退款" : "提现"}</Badge> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className={`font-mono tabular ${r.amount < 0 ? "text-danger" : ""}`}>{money(r.amount)}</span> },
    { key: "fee", title: "手续费", align: "right", render: (r) => <span className="font-mono tabular text-ink-500">{money(r.fee)}</span> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <DataTable columns={columns} rows={paged.rows} empty="暂无流水" />
      <Pagination page={paged.page} pages={paged.pages} total={paged.total} pageSize={paged.pageSize} onChange={setPage} />
    </>
  );
}

function FeePage() {
  const d = adminService.dashboard();
  const merchants = merchantService.all().slice(0, 8);
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <StatCard title="累计手续费" value={money(d.platformFee)} tone="gold" icon={<RefreshCw size={20} />} />
        <StatCard title="今日交易额" value={money(d.todayAmount)} tone="brand" icon={<RefreshCw size={20} />} />
        <StatCard title="平均费率" value={(d.totalAmount ? (d.platformFee / d.totalAmount * 100).toFixed(2) : "0") + "%"} tone="success" icon={<RefreshCw size={20} />} />
      </div>
      <div className="card p-5">
        <h3 className="section-title text-base mb-3">各商户费率</h3>
        <DataTable
          columns={[
            { key: "name", title: "商户", render: (m) => m.name },
            { key: "rate", title: "费率", align: "right", render: (m) => <span className="font-mono tabular">{(m.rate * 100).toFixed(2)}%</span> },
            { key: "totalAmount", title: "成交额", align: "right", render: (m) => <span className="font-mono tabular">{money(m.totalAmount)}</span> },
            { key: "estFee", title: "估算手续费", align: "right", render: (m) => <span className="font-mono tabular text-gold-600">{money(m.totalAmount * m.rate)}</span> },
          ] as Column<typeof merchants[number]>[]}
          rows={merchants}
        />
      </div>
    </>
  );
}

function FinanceDocPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 8);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "单据号", render: (r) => <span className="font-mono text-xs">{r.id.slice(-10)}</span> },
    { key: "category", title: "类型", render: (r) => <Badge tone="brand">{r.category}</Badge> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: () => <button className="btn-ghost btn-sm"><Download size={13} /></button> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><div className="flex-1" /><button className="btn-secondary btn-sm"><Download size={14} /> 导出</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

function AutoWithdrawPage() {
  const toast = useToast();
  const cfg = adminService.config();
  const [limit, setLimit] = useState(String(cfg.autoWithdrawLimit ?? 500));
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="card p-5 lg:col-span-2">
        <h3 className="section-title text-base mb-4">自动提现配置</h3>
        <Field label="免审额度(元)" hint="单笔提现金额 ≤ 此值时,系统自动打款,无需人工审核">
          <input className="input" type="number" value={limit} onChange={(e) => setLimit(e.target.value)} />
        </Field>
        <div className="mt-4 flex justify-end">
          <button className="btn-primary" onClick={() => { adminService.updateConfig({ autoWithdrawLimit: Number(limit) }); adminService.log("更新自动提现配置", "/admin/finance/withdraw/auto", `额度 ${limit}`); toast.success("已保存"); }}><Save size={14} /> 保存配置</button>
        </div>
      </div>
      <div className="card p-5">
        <h3 className="section-title text-base mb-3">说明</h3>
        <p className="text-xs text-ink-500 leading-relaxed">
          超过免审额度的提现申请将进入「待审核」队列,由财务专员在提现管理页人工核对后打款或驳回。
        </p>
      </div>
    </div>
  );
}

function PaymentPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 10);
  const columns: Column<MockRow>[] = [
    { key: "name", title: label, render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "category", title: "通道", render: (r) => <Badge tone="info">{r.category}</Badge> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: () => <button className="btn-ghost btn-sm"><Eye size={13} /></button> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder={`搜索${label}...`} className="w-64" /><div className="flex-1" /><button className="btn-secondary btn-sm"><RefreshCw size={14} /> 刷新</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

function RankingPage({ path, label }: { path: string; label: string }) {
  const rankings = merchantService.rankings("month").slice(0, 10);
  const rows = rankings.map((r) => ({ ...r, id: r.merchant.id }));
  const isFeatured = path.includes("featured") || path.includes("home");
  const columns: Column<typeof rows[number]>[] = [
    { key: "rank", title: "排名", render: (r) => <span className="font-mono font-semibold tabular">No.{r.rank}</span> },
    { key: "name", title: "商户", render: (r) => <Link to={`/admin/merchants/${r.merchant.id}`} className="link">{r.merchant.name}</Link> },
    { key: "amount", title: "成交额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount)}</span> },
    { key: "sales", title: "销量", align: "right", render: (r) => <span className="font-mono tabular">{num(r.sales)}</span> },
    { key: "rating", title: "评分", align: "right", render: (r) => <span className="font-mono tabular">{r.rating.toFixed(1)}</span> },
    { key: "actions", title: isFeatured ? "推荐" : "操作", render: () => isFeatured ? <Badge tone="gold">已推荐</Badge> : <button className="btn-ghost btn-sm"><Eye size={13} /></button> },
  ];
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title text-base">{label}</h3>
        {path.includes("refresh") && <button className="btn-primary btn-sm"><RefreshCw size={14} /> 立即刷新</button>}
      </div>
      <DataTable columns={columns} rows={rows} />
    </div>
  );
}

function MarketingPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 10);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "活动名称", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "category", title: "类型", render: (r) => <Badge tone="brand">{r.category}</Badge> },
    { key: "count", title: "参与人次", align: "right", render: (r) => <span className="font-mono tabular">{num(r.count || 0)}</span> },
    { key: "amount", title: "优惠金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "创建时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: () => (
      <div className="flex gap-1"><button className="btn-ghost btn-sm"><Edit3 size={13} /></button><button className="btn-ghost btn-sm text-danger"><Trash2 size={13} /></button></div>
    ) },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder={`搜索${label}...`} className="w-64" /><div className="flex-1" /><button className="btn-primary btn-sm"><Plus size={14} /> 新建活动</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

function ProductSubPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 10);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "商品", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "category", title: "分类", render: (r) => <Badge tone="brand">{r.category}</Badge> },
    { key: "count", title: "库存", align: "right", render: (r) => <span className="font-mono tabular">{num(r.count || 0)}</span> },
    { key: "amount", title: "价格", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder={`搜索${label}...`} className="w-64" /><Select value="all" onChange={() => {}} options={[{ label: "全部", value: "all" }]} /><div className="flex-1" /><button className="btn-secondary btn-sm"><RefreshCw size={14} /> 刷新</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

function OrderSubPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 10);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "订单号", render: (r) => <span className="font-mono text-xs">{r.id.slice(-10)}</span> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "ip", title: "IP", render: (r) => <span className="font-mono text-xs">{r.ip}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: () => <button className="btn-ghost btn-sm"><Eye size={13} /></button> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder={`搜索${label}...`} className="w-64" /><div className="flex-1" /><button className="btn-secondary btn-sm"><Download size={14} /> 导出</button></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

function UserSubPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 10);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "用户", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "amount", title: "余额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "count", title: "等级", align: "right", render: (r) => <span className="font-mono tabular">Lv.{(r.count || 0) % 6}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
    { key: "actions", title: "操作", render: () => <button className="btn-ghost btn-sm"><Edit3 size={13} /></button> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder={`搜索${label}...`} className="w-64" /><div className="flex-1" /></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}

function MerchantSubPage({ label }: { path: string; label: string }) {
  const rows = genRows(label, 10);
  const columns: Column<MockRow>[] = [
    { key: "name", title: "商户", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "category", title: "类型", render: (r) => <Badge tone="brand">{r.category}</Badge> },
    { key: "amount", title: "成交额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount || 0)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];
  return (
    <>
      <div className="card p-4 mb-4"><FilterBar><SearchInput value="" onChange={() => {}} placeholder={`搜索${label}...`} className="w-64" /><div className="flex-1" /></FilterBar></div>
      <DataTable columns={columns} rows={rows} />
    </>
  );
}
