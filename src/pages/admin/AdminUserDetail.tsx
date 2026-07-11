import { useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck, ShieldOff, Ban, Wallet, BadgeCheck, RefreshCw } from "lucide-react";
import { adminService } from "../../services/admin";
import { orderService } from "../../services/order";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Field } from "../../components/ui/Form";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import { money, fmtDate, fromNow } from "../../lib/format";
import type { Order, User } from "../../types";

export function AdminUserDetail() {
  const { id = "" } = useParams();
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const user = useMemo<User | undefined>(() => adminService.listUsers().find((u) => u.id === id), [id, tick]);
  const orders = useMemo(() => orderService.list({ userId: id, pageSize: 100 }).rows, [id, tick]);

  const [banOpen, setBanOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [balanceOpen, setBalanceOpen] = useState(false);
  const [delta, setDelta] = useState("");
  const [remark, setRemark] = useState("");

  if (!user) {
    return (
      <div>
        <PageHeader title="用户详情" subtitle="管理控制台 · 用户管理" breadcrumb={<Link to="/admin/users" className="link"><ArrowLeft size={12} /> 返回用户列表</Link>} />
        <div className="card"><EmptyState title="用户不存在" hint="该用户可能已被删除" action={<Link to="/admin/users" className="btn-primary">返回用户列表</Link>} /></div>
      </div>
    );
  }

  const onBan = () => {
    const banned = user.status !== "banned";
    adminService.banUser(user.id, banned);
    toast.success(banned ? "已封禁用户" : "已解封用户");
    setBanOpen(false); refresh();
  };
  const onVerify = () => {
    adminService.verifyUser(user.id, !user.verified);
    toast.success(user.verified ? "已取消实名" : "已通过实名审核");
    setVerifyOpen(false); refresh();
  };
  const onAdjust = () => {
    const d = Number(delta);
    if (!delta || isNaN(d) || d === 0) { toast.warning("请输入非零金额"); return; }
    adminService.adjustBalance(user.id, d, remark);
    toast.success(`余额已${d > 0 ? "增加" : "扣减"} ${money(Math.abs(d))}`);
    setBalanceOpen(false); setDelta(""); setRemark(""); refresh();
  };

  const orderColumns: Column<Order>[] = [
    { key: "orderNo", title: "订单号", render: (r) => <Link to={`/admin/orders/${r.id}`} className="link font-mono text-xs">{r.orderNo}</Link> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "下单时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title={`用户详情 · ${user.nickname}`}
        subtitle="管理控制台 · 用户管理"
        breadcrumb={<Link to="/admin/users" className="link"><ArrowLeft size={12} /> 返回用户列表</Link>}
        actions={<button className="btn-ghost btn-sm" onClick={refresh}><RefreshCw size={14} /> 刷新</button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 用户信息 */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="section-title text-base mb-4">基本信息</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <Info label="账号" value={user.account} mono />
            <Info label="昵称" value={user.nickname} />
            <Info label="角色" value={<Badge tone={user.role === "merchant" ? "brand" : user.role === "admin" ? "danger" : "neutral"}>{user.role === "merchant" ? "商户" : user.role === "admin" ? "管理员" : "普通用户"}</Badge>} />
            <Info label="等级" value={<span className="font-mono">Lv.{user.level}</span>} />
            <Info label="实名认证" value={user.verified ? <Badge tone="success"><BadgeCheck size={12} /> 已认证</Badge> : <Badge tone="neutral">未认证</Badge>} />
            <Info label="状态" value={<StatusBadge status={user.status} />} />
            <Info label="余额" value={<span className="font-mono tabular font-semibold">{money(user.balance)}</span>} />
            <Info label="注册时间" value={fmtDate(user.createdAt)} />
            <Info label="最近登录" value={user.lastLoginAt ? <span title={fmtDate(user.lastLoginAt)}>{fromNow(user.lastLoginAt)}</span> : "从未"} />
          </div>
          {user.tags.length > 0 && (
            <div className="mt-4 pt-4 border-t border-ink-100">
              <p className="label">用户标签</p>
              <div className="flex gap-1.5 flex-wrap">{user.tags.map((t) => <Badge key={t} tone="info">{t}</Badge>)}</div>
            </div>
          )}
          <div className="mt-5 pt-4 border-t border-ink-100 flex flex-wrap gap-2">
            <button className={user.status === "banned" ? "btn-primary btn-sm" : "btn-danger btn-sm"} onClick={() => setBanOpen(true)}>
              {user.status === "banned" ? <><ShieldCheck size={13} /> 解封</> : <><Ban size={13} /> 封禁</>}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => setVerifyOpen(true)}>
              {user.verified ? <><ShieldOff size={13} /> 取消实名</> : <><ShieldCheck size={13} /> 通过实名</>}
            </button>
            <button className="btn-gold btn-sm" onClick={() => setBalanceOpen(true)}><Wallet size={13} /> 余额调整</button>
          </div>
        </div>

        {/* 风险提示 */}
        <div className="card p-5">
          <h3 className="section-title text-base mb-3">账户概览</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-ink-500">用户 ID</span><span className="font-mono text-xs">{user.id}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">订单数</span><span className="font-mono">{orders.length}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">累计消费</span><span className="font-mono">{money(orders.filter((o) => ["paid", "shipped", "closed"].includes(o.status)).reduce((s, o) => s + o.amount, 0))}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">退款数</span><span className="font-mono">{orders.filter((o) => o.status === "refunded").length}</span></div>
          </div>
          <div className="mt-4 pt-4 border-t border-ink-100 text-xs text-ink-400 leading-relaxed">
            封禁后该用户将无法登录与下单;余额调整支持正负数,所有操作均记入操作日志。
          </div>
        </div>
      </div>

      {/* 用户订单 */}
      <div className="mt-4">
        <h3 className="section-title text-base mb-3">用户订单</h3>
        {orders.length === 0 ? (
          <div className="card"><EmptyState title="暂无订单记录" /></div>
        ) : (
          <DataTable columns={orderColumns} rows={orders} />
        )}
      </div>

      {/* 封禁确认 */}
      <Modal open={banOpen} onClose={() => setBanOpen(false)} title={user.status === "banned" ? "解封用户" : "封禁用户"} footer={
        <>
          <button className="btn-secondary" onClick={() => setBanOpen(false)}>取消</button>
          <button className={user.status === "banned" ? "btn-primary" : "btn-danger"} onClick={onBan}>
            {user.status === "banned" ? "确认解封" : "确认封禁"}
          </button>
        </>
      }>
        <p className="text-sm text-ink-600">
          {user.status === "banned"
            ? `确认解封用户「${user.nickname}」?解封后该用户可正常登录与下单。`
            : `确认封禁用户「${user.nickname}」?封禁后该用户将无法登录与下单。`}
        </p>
      </Modal>

      {/* 实名确认 */}
      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title={user.verified ? "取消实名认证" : "通过实名审核"} footer={
        <>
          <button className="btn-secondary" onClick={() => setVerifyOpen(false)}>取消</button>
          <button className="btn-primary" onClick={onVerify}>确认</button>
        </>
      }>
        <p className="text-sm text-ink-600">确认{user.verified ? "取消" : "通过"}用户「{user.nickname}」的实名认证?</p>
      </Modal>

      {/* 余额调整 */}
      <Modal open={balanceOpen} onClose={() => { setBalanceOpen(false); setDelta(""); setRemark(""); }} title="余额调整" footer={
        <>
          <button className="btn-secondary" onClick={() => { setBalanceOpen(false); setDelta(""); setRemark(""); }}>取消</button>
          <button className="btn-gold" onClick={onAdjust}><Wallet size={14} /> 确认调整</button>
        </>
      }>
        <div className="space-y-3">
          <div className="bg-ink-50 rounded p-3 text-sm flex justify-between">
            <span className="text-ink-500">当前余额</span>
            <span className="font-mono font-semibold">{money(user.balance)}</span>
          </div>
          <Field label="调整金额(元)" required hint="正数增加,负数扣减">
            <input className="input" type="number" value={delta} onChange={(e) => setDelta(e.target.value)} placeholder="如 100 或 -50" />
          </Field>
          <Field label="备注" required>
            <input className="input" value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="请填写调整原因" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}

function Info({ label, value, mono }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className={`text-sm text-ink-800 ${mono ? "font-mono" : ""}`}>{value}</div>
    </div>
  );
}
