import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, Eye, RefreshCw, Store } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { adminService } from "../../services/admin";
import type { Merchant } from "../../types";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Tabs } from "../../components/ui/Tabs";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { EmptyState } from "../../components/ui/EmptyState";
import { Field, Select } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";
import { fmtDate, fromNow } from "../../lib/format";

export function AdminMerchantsAudit() {
  const toast = useToast();
  const [tab, setTab] = useState<"pending" | "history">("pending");
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const pending = useMemo(() => merchantService.all().filter((m) => m.status === "pending"), [tick]);
  const history = useMemo(() => merchantService.all().filter((m) => m.status === "approved" || m.status === "rejected").sort((a, b) => b.createdAt - a.createdAt), [tick]);

  const [auditing, setAuditing] = useState<Merchant | null>(null);
  const [reason, setReason] = useState("");

  const doAudit = async (pass: boolean) => {
    if (!auditing) return;
    if (!pass && !reason.trim()) {
      toast.warning("请填写驳回原因");
      return;
    }
    await merchantService.audit(auditing.id, pass, pass ? undefined : reason);
    adminService.log(pass ? "通过商户入驻" : "驳回商户入驻", auditing.id, `${auditing.name}${pass ? "" : " 原因:" + reason}`);
    toast.success(pass ? "已通过审核" : "已驳回申请");
    setAuditing(null);
    setReason("");
    refresh();
  };

  const pendingColumns: Column<Merchant>[] = [
    { key: "name", title: "商户名", render: (m) => <span className="font-medium text-ink-800">{m.name}</span> },
    { key: "type", title: "类型", render: (m) => <Badge tone={m.type === "enterprise" ? "brand" : "neutral"}>{m.type === "enterprise" ? "企业" : "个人"}</Badge> },
    { key: "code", title: "店铺码", render: (m) => <span className="font-mono text-xs text-ink-500">{m.code}</span> },
    { key: "createdAt", title: "申请时间", render: (m) => <span className="text-xs text-ink-500" title={fmtDate(m.createdAt)}>{fromNow(m.createdAt)}</span> },
    { key: "contact", title: "联系方式", render: (m) => <span className="font-mono text-xs">{m.contact}</span> },
    { key: "actions", title: "操作", render: (m) => (
      <button className="btn-secondary btn-sm" onClick={() => { setAuditing(m); setReason(""); }}><Eye size={13} /> 审核</button>
    ) },
  ];

  const historyColumns: Column<Merchant>[] = [
    { key: "name", title: "商户名", render: (m) => <Link to={`/admin/merchants/${m.id}`} className="link font-medium">{m.name}</Link> },
    { key: "type", title: "类型", render: (m) => <Badge tone={m.type === "enterprise" ? "brand" : "neutral"}>{m.type === "enterprise" ? "企业" : "个人"}</Badge> },
    { key: "createdAt", title: "申请时间", render: (m) => <span className="text-xs text-ink-500">{fmtDate(m.createdAt)}</span> },
    { key: "status", title: "审核结果", render: (m) => <StatusBadge status={m.status} /> },
    { key: "auditReason", title: "驳回原因", render: (m) => <span className="text-xs text-ink-500">{m.auditReason || "-"}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="入驻审核"
        subtitle="管理控制台 · 商户管理"
        actions={<button className="btn-ghost btn-sm" onClick={refresh}><RefreshCw size={14} /> 刷新</button>}
      />

      <Tabs
        items={[
          { key: "pending", label: "待审核", count: pending.length },
          { key: "history", label: "已审核", count: history.length },
        ]}
        active={tab}
        onChange={(k) => setTab(k as "pending" | "history")}
        className="mb-4"
      />

      {tab === "pending" ? (
        pending.length === 0 ? (
          <div className="card"><EmptyState title="暂无待审核商户" hint="新商户提交入驻申请后将显示于此" icon={<Store size={40} strokeWidth={1.2} />} /></div>
        ) : (
          <DataTable columns={pendingColumns} rows={pending} empty="暂无待审核商户" />
        )
      ) : (
        history.length === 0 ? (
          <div className="card"><EmptyState title="暂无审核记录" /></div>
        ) : (
          <DataTable columns={historyColumns} rows={history} empty="暂无审核记录" />
        )
      )}

      <Modal
        open={!!auditing}
        onClose={() => { setAuditing(null); setReason(""); }}
        title="商户入驻审核"
        size="lg"
        footer={
          <>
            <button className="btn-secondary" onClick={() => { setAuditing(null); setReason(""); }}>取消</button>
            <button className="btn-danger" onClick={() => doAudit(false)}><XCircle size={14} /> 驳回</button>
            <button className="btn-primary" onClick={() => doAudit(true)}><CheckCircle2 size={14} /> 通过</button>
          </>
        }
      >
        {auditing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <InfoRow label="商户名称" value={auditing.name} />
              <InfoRow label="店铺码" value={auditing.code} mono />
              <InfoRow label="商户类型" value={auditing.type === "enterprise" ? "企业" : "个人"} />
              <InfoRow label="联系方式" value={auditing.contact} mono />
              <InfoRow label="保证金" value={`¥${auditing.deposit}`} />
              <InfoRow label="申请时间" value={fmtDate(auditing.createdAt)} />
            </div>
            <div>
              <p className="label">店铺简介</p>
              <p className="text-sm text-ink-700 bg-ink-50 rounded p-3">{auditing.intro || "(未填写)"}</p>
            </div>
            <Field label="驳回原因" hint="仅在驳回时填写;通过可留空">
              <Select value={reason} onChange={setReason} options={[
                { label: "请选择驳回原因(或手动输入下方文本框)", value: "" },
                { label: "资质材料不全", value: "资质材料不全" },
                { label: "信息填写有误", value: "信息填写有误" },
                { label: "涉嫌违规经营", value: "涉嫌违规经营" },
              ]} />
              <input className="input mt-2" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="或手动输入驳回原因" />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="label">{label}</p>
      <p className={`text-sm text-ink-800 ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}
