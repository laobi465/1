import { useMemo, useState } from "react";
import { Eye, EyeOff, Save, KeyRound, ShieldCheck, Terminal, FileCode2, RefreshCw } from "lucide-react";
import { yipayService } from "../../services/yipay";
import { adminService } from "../../services/admin";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Badge } from "../../components/ui/Badge";
import { Field } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";
import { money, fmtDate } from "../../lib/format";
import { md5 } from "../../lib/md5";
import type { YiPayConfig, PaymentLog } from "../../types";

export function AdminYiPayConfig() {
  const toast = useToast();
  const [cfg, setCfg] = useState<YiPayConfig>(yipayService.config());
  const [showKey, setShowKey] = useState(false);
  const [logs, setLogs] = useState<PaymentLog[]>(yipayService.paymentLogs());
  const [testInput, setTestInput] = useState("pid=10086&out_trade_no=CH20250701001&money=99.50");
  const refreshLogs = () => setLogs(yipayService.paymentLogs());

  const set = (patch: Partial<YiPayConfig>) => setCfg((c) => ({ ...c, ...patch }));

  const onSave = () => {
    yipayService.updateConfig(cfg);
    adminService.log("更新易支付配置", "/admin/payment/yipay", `启用:${cfg.enabled} 网关:${cfg.gateway}`);
    toast.success("易支付配置已保存");
  };

  const signResult = useMemo(() => md5(testInput).toLowerCase(), [testInput]);

  // 示例下单参数
  const sampleParams = useMemo(() => {
    const params: Record<string, string> = {
      pid: cfg.pid,
      type: "alipay",
      out_trade_no: "CH20250701001",
      notify_url: cfg.notifyUrl,
      return_url: cfg.returnUrl,
      name: "数字商品示例",
      money: "99.50",
    };
    const sign = yipayService.sign(params, cfg.key);
    const display: Record<string, string> = { ...params, sign, sign_type: "MD5" };
    return display;
  }, [cfg]);

  const columns: Column<PaymentLog>[] = [
    { key: "orderNo", title: "订单号", render: (r) => <span className="font-mono text-xs">{r.orderNo}</span> },
    { key: "channel", title: "通道", render: (r) => <Badge tone="info">{r.channel}</Badge> },
    { key: "amount", title: "金额", align: "right", render: (r) => <span className="font-mono tabular">{money(r.amount)}</span> },
    { key: "status", title: "状态", render: (r) => <Badge tone={r.status === "success" ? "success" : r.status === "failed" ? "danger" : "info"}>{r.status === "success" ? "成功" : r.status === "failed" ? "失败" : r.status === "callback" ? "回调" : "已创建"}</Badge> },
    { key: "createdAt", title: "时间", render: (r) => <span className="text-xs text-ink-500">{fmtDate(r.createdAt)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="易支付配置"
        subtitle="管理控制台 · 支付管理"
        actions={
          <>
            <button className="btn-ghost btn-sm" onClick={refreshLogs}><RefreshCw size={14} /> 刷新日志</button>
            <button className="btn-primary" onClick={onSave}><Save size={14} /> 保存配置</button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 配置表单 */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="section-title text-base mb-4 flex items-center gap-2"><KeyRound size={16} className="text-brand-500" /> 易支付参数</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="启用易支付" hint="关闭后下单将不可用">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => set({ enabled: !cfg.enabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${cfg.enabled ? "bg-brand-500" : "bg-ink-300"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${cfg.enabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
                <span className="text-sm text-ink-600">{cfg.enabled ? "已启用" : "已关闭"}</span>
              </div>
            </Field>
            <Field label="商户 PID" required>
              <input className="input" value={cfg.pid} onChange={(e) => set({ pid: e.target.value })} placeholder="如 10086" />
            </Field>
            <Field label="商户密钥" required hint="用于 MD5 签名,请妥善保管">
              <div className="relative">
                <input className="input pr-10 font-mono" type={showKey ? "text" : "password"} value={cfg.key} onChange={(e) => set({ key: e.target.value })} />
                <button type="button" onClick={() => setShowKey(!showKey)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700">
                  {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </Field>
            <Field label="网关地址" required>
              <input className="input" value={cfg.gateway} onChange={(e) => set({ gateway: e.target.value })} placeholder="https://pay.example.com/submit.php" />
            </Field>
            <Field label="异步通知 URL" required hint="支付结果异步回调地址">
              <input className="input" value={cfg.notifyUrl} onChange={(e) => set({ notifyUrl: e.target.value })} />
            </Field>
            <Field label="同步跳转 URL" required hint="支付完成后浏览器跳转地址">
              <input className="input" value={cfg.returnUrl} onChange={(e) => set({ returnUrl: e.target.value })} />
            </Field>
          </div>
          <div className="mt-5 pt-4 border-t border-ink-100 flex justify-end">
            <button className="btn-primary" onClick={onSave}><Save size={14} /> 保存配置</button>
          </div>
        </div>

        {/* 签名测试 */}
        <div className="card p-5">
          <h3 className="section-title text-base mb-3 flex items-center gap-2"><Terminal size={16} className="text-gold-500" /> 签名测试</h3>
          <Field label="待签名字符串" hint="参数按 key 升序拼接 & 连接">
            <textarea className="input min-h-[80px] font-mono text-xs" value={testInput} onChange={(e) => setTestInput(e.target.value)} />
          </Field>
          <div className="mt-2">
            <p className="label">MD5 签名结果(小写)</p>
            <div className="card-secret break-all">{signResult}</div>
          </div>
          <div className="mt-4 pt-4 border-t border-ink-100">
            <p className="text-xs text-ink-500 leading-relaxed">
              签名规则:将参数按 key 升序以 <code className="font-mono text-ink-700">key=value</code> 用 <code className="font-mono text-ink-700">&amp;</code> 拼接,
              末尾追加商户密钥后做 MD5,结果转小写。
            </p>
          </div>
        </div>
      </div>

      {/* 示例支付参数 */}
      <div className="card p-5 mt-4">
        <h3 className="section-title text-base mb-3 flex items-center gap-2"><FileCode2 size={16} className="text-brand-500" /> 下单参数示例</h3>
        <div className="bg-brand-900 text-brand-50 rounded p-4 overflow-x-auto">
          <pre className="font-mono text-xs leading-relaxed">
{Object.entries(sampleParams).map(([k, v]) => `${k.padEnd(16)} = ${k === "sign" || k === "key" ? v : v}`).join("\n")}
          </pre>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-ink-500">
          <ShieldCheck size={14} className="text-success" />
          回调验签时使用相同密钥对回调参数重新签名,比对 sign 字段是否一致。
        </div>
      </div>

      {/* 支付日志 */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="section-title text-base">支付日志</h3>
          <Badge tone="neutral">共 {logs.length} 条</Badge>
        </div>
        {logs.length === 0 ? (
          <div className="card py-10 text-center text-sm text-ink-400">暂无支付日志,产生交易后将自动记录</div>
        ) : (
          <DataTable columns={columns} rows={logs.slice(0, 20)} />
        )}
      </div>
    </div>
  );
}
