import { useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Ban, ShieldCheck, Star, Wallet, TrendingUp, RefreshCw, ExternalLink } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { productService } from "../../services/product";
import { orderService } from "../../services/order";
import { financeService } from "../../services/finance";
import { adminService } from "../../services/admin";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Field, Select } from "../../components/ui/Form";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import { money, num, fmtDate, fromNow } from "../../lib/format";
import type { Merchant, Product, Order } from "../../types";

export function AdminMerchantDetail() {
  const { id = "" } = useParams();
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const merchant = useMemo<Merchant | null>(() => merchantService.getById(id), [id, tick]);
  const wallet = useMemo(() => (id ? financeService.wallet(id) : null), [id, tick]);
  const products = useMemo<Product[]>(() => (id ? productService.byMerchant(id) : []), [id, tick]);
  const orders = useMemo<Order[]>(() => (id ? orderService.list({ merchantId: id, pageSize: 50 }).rows : []), [id, tick]);

  const [banOpen, setBanOpen] = useState(false);
  const [levelOpen, setLevelOpen] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const [level, setLevel] = useState("1");
  const [rate, setRate] = useState("");

  if (!merchant) {
    return (
      <div>
        <PageHeader title="商户详情" subtitle="管理控制台 · 商户管理" breadcrumb={<Link to="/admin/merchants" className="link"><ArrowLeft size={12} /> 返回商户列表</Link>} />
        <div className="card"><EmptyState title="商户不存在" action={<Link to="/admin/merchants" className="btn-primary">返回商户列表</Link>} /></div>
      </div>
    );
  }

  const onBan = async () => {
    const banned = merchant.status !== "banned";
    await merchantService.update(merchant.id, { status: banned ? "banned" : "approved" });
    adminService.log(banned ? "封禁商户" : "解封商户", merchant.id, merchant.name);
    toast.success(banned ? "已封禁商户" : "已解封商户");
    setBanOpen(false); refresh();
  };
  const onLevel = async () => {
    const lv = Number(level) as 1 | 2 | 3 | 4 | 5;
    await merchantService.update(merchant.id, { level: lv });
    adminService.log("调整商户等级", merchant.id, `${merchant.name} → Lv.${lv}`);
    toast.success(`等级已调整为 Lv.${lv}`);
    setLevelOpen(false); refresh();
  };
  const onRate = async () => {
    const r = Number(rate);
    if (isNaN(r) || r < 0 || r > 0.5) { toast.warning("费率请输入 0~0.5 之间的小数"); return; }
    await merchantService.update(merchant.id, { rate: r });
    adminService.log("调整商户费率", merchant.id, `${merchant.name} → ${(r * 100).toFixed(2)}%`);
    toast.success(`费率已调整为 ${(r * 100).toFixed(2)}%`);
    setRateOpen(false); refresh();
  };

  const productColumns: Column<Product>[] = [
    { key: "name", title: "商品", render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "price", title: "价格", align: "right", render: (r) => <span className="font-mono tabular">{money(r.price)}</span> },
    { key: "stock", title: "库存", align: "right", render: (r) => <span className="font-mono tabular">{num(r.stock)}</span> },
    { key: "sold", title: "销量", align: "right", render: (r) => <span className="font-mono tabular">{num(r.sold)}</span> },
    { key: "delivery", title: "发货", render: (r) => <Badge tone={r.delivery === "auto" ? "success" : "warning"}>{r.delivery === "auto" ? "自动" : "手动"}</Badge> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
  ];
  const orderColumns: Column<Order>[] = [
    { key: "orderNo", title: "订单号", render: (r) => <Link to={`/admin/orders/${r.id}`} className="link font-mono text-xs">{r.orderNo}</Link> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount)}</span> },
    { key: "fee", title: "手续费", align: "right", render: (r) => <span className="font-mono tabular text-ink-500">{money(r.fee)}</span> },
    { key: "status", title: "状态", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", title: "下单时间", render: (r) => <span className="text-xs text-ink-500">{fromNow(r.createdAt)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title={`商户详情 · ${merchant.name}`}
        subtitle="管理控制台 · 商户管理"
        breadcrumb={<Link to="/admin/merchants" className="link"><ArrowLeft size={12} /> 返回商户列表</Link>}
        actions={
          <>
            <Link to={`/shop/${merchant.code}`} className="btn-ghost btn-sm" target="_blank"><ExternalLink size={14} /> 查看店铺</Link>
            <button className="btn-ghost btn-sm" onClick={refresh}><RefreshCw size={14} /> 刷新</button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 商户信息 */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-base">商户信息</h3>
            <StatusBadge status={merchant.status} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <Info label="商户名称" value={merchant.name} />
            <Info label="店铺码" value={<Link to={`/shop/${merchant.code}`} className="link font-mono text-xs" target="_blank">/shop/{merchant.code}</Link>} />
            <Info label="类型" value={<Badge tone={merchant.type === "enterprise" ? "brand" : "neutral"}>{merchant.type === "enterprise" ? "企业" : "个人"}</Badge>} />
            <Info label="等级" value={<span className="font-mono">Lv.{merchant.level}</span>} />
            <Info label="费率" value={<span className="font-mono">{(merchant.rate * 100).toFixed(2)}%</span>} />
            <Info label="状态" value={<StatusBadge status={merchant.status} />} />
            <Info label="保证金" value={<span className="font-mono">{money(merchant.deposit)}</span>} />
            <Info label="保证金缴纳" value={merchant.depositPaid ? <Badge tone="success">已缴纳</Badge> : <Badge tone="warning">未缴纳</Badge>} />
            <Info label="信用分" value={<span className="font-mono">{merchant.creditScore}</span>} />
            <Info label="累计销量" value={<span className="font-mono tabular">{num(merchant.totalSales)}</span>} />
            <Info label="累计成交额" value={<span className="font-mono tabular font-semibold">{money(merchant.totalAmount)}</span>} />
            <Info label="评分" value={<span className="font-mono flex items-center gap-1"><Star size={12} className="text-gold-500" /> {merchant.rating.toFixed(1)} ({merchant.ratingCount})</span>} />
            <Info label="联系方式" value={<span className="font-mono text-xs">{merchant.contact}</span>} />
            <Info label="入驻时间" value={fmtDate(merchant.createdAt)} />
          </div>
          <div className="mt-4 pt-4 border-t border-ink-100">
            <p className="label">店铺简介</p>
            <p className="text-sm text-ink-700 bg-ink-50 rounded p-3">{merchant.intro || "(未填写)"}</p>
          </div>
          <div className="mt-5 pt-4 border-t border-ink-100 flex flex-wrap gap-2">
            <button className={merchant.status === "banned" ? "btn-primary btn-sm" : "btn-danger btn-sm"} onClick={() => setBanOpen(true)}>
              {merchant.status === "banned" ? <><ShieldCheck size={13} /> 解封</> : <><Ban size={13} /> 封禁</>}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => { setLevel(String(merchant.level)); setLevelOpen(true); }}>等级调整</button>
            <button className="btn-secondary btn-sm" onClick={() => { setRate(String(merchant.rate)); setRateOpen(true); }}>费率调整</button>
          </div>
        </div>

        {/* 钱包信息 */}
        <div className="card p-5">
          <h3 className="section-title text-base mb-3 flex items-center gap-2"><Wallet size={16} className="text-gold-500" /> 钱包信息</h3>
          {wallet && (
            <div className="space-y-3 text-sm">
              <div className="bg-success/5 border border-success/20 rounded p-3">
                <p className="text-xs text-ink-500">可用余额</p>
                <p className="font-mono text-xl font-semibold text-success tabular">{money(wallet.available)}</p>
              </div>
              <div className="flex justify-between"><span className="text-ink-500">冻结金额</span><span className="font-mono text-warning">{money(wallet.frozen)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">待入账</span><span className="font-mono">{money(wallet.pending)}</span></div>
              <div className="flex justify-between border-t border-ink-100 pt-3"><span className="text-ink-500">累计收入</span><span className="font-mono font-semibold">{money(wallet.total)}</span></div>
            </div>
          )}
          <Link to="/admin/finance/withdraw" className="btn-secondary btn-sm w-full mt-4"><TrendingUp size={13} /> 查看提现记录</Link>
        </div>
      </div>

      {/* 商品列表 */}
      <div className="mt-4">
        <h3 className="section-title text-base mb-3">商户商品 <span className="text-xs text-ink-400 font-sans font-normal">({products.length})</span></h3>
        {products.length === 0 ? <div className="card"><EmptyState title="暂无商品" /></div> : <DataTable columns={productColumns} rows={products.slice(0, 10)} />}
      </div>

      {/* 近期订单 */}
      <div className="mt-4">
        <h3 className="section-title text-base mb-3">近期订单 <span className="text-xs text-ink-400 font-sans font-normal">({orders.length})</span></h3>
        {orders.length === 0 ? <div className="card"><EmptyState title="暂无订单" /></div> : <DataTable columns={orderColumns} rows={orders} />}
      </div>

      {/* 封禁确认 */}
      <Modal open={banOpen} onClose={() => setBanOpen(false)} title={merchant.status === "banned" ? "解封商户" : "封禁商户"} footer={
        <>
          <button className="btn-secondary" onClick={() => setBanOpen(false)}>取消</button>
          <button className={merchant.status === "banned" ? "btn-primary" : "btn-danger"} onClick={onBan}>
            {merchant.status === "banned" ? "确认解封" : "确认封禁"}
          </button>
        </>
      }>
        <p className="text-sm text-ink-600">确认{merchant.status === "banned" ? "解封" : "封禁"}商户「{merchant.name}」?{merchant.status !== "banned" && "封禁后该商户商品将无法交易。"}</p>
      </Modal>

      {/* 等级调整 */}
      <Modal open={levelOpen} onClose={() => setLevelOpen(false)} title="等级调整" footer={
        <>
          <button className="btn-secondary" onClick={() => setLevelOpen(false)}>取消</button>
          <button className="btn-primary" onClick={onLevel}>确认调整</button>
        </>
      }>
        <Field label="商户等级" hint="等级影响费率下限与权益,1-5 级">
          <Select value={level} onChange={setLevel} options={[1, 2, 3, 4, 5].map((n) => ({ label: `Lv.${n}`, value: String(n) }))} />
        </Field>
      </Modal>

      {/* 费率调整 */}
      <Modal open={rateOpen} onClose={() => setRateOpen(false)} title="费率调整" footer={
        <>
          <button className="btn-secondary" onClick={() => setRateOpen(false)}>取消</button>
          <button className="btn-primary" onClick={onRate}>确认调整</button>
        </>
      }>
        <Field label="交易费率" required hint="输入小数,如 0.02 表示 2%;范围 0~0.5">
          <input className="input" type="number" step="0.001" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="如 0.02" />
        </Field>
        <p className="mt-2 text-xs text-ink-500">当前费率:<span className="font-mono text-ink-700">{(merchant.rate * 100).toFixed(2)}%</span></p>
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="text-sm text-ink-800">{value}</div>
    </div>
  );
}
