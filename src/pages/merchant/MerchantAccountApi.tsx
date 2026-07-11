import { useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Copy, Terminal, BookOpen, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { uid } from "../../lib/utils";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field } from "../../components/ui/Form";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";

export function MerchantAccountApi() {
  const { merchant } = useAuthStore();
  const toast = useToast();
  const [apiKey, setApiKey] = useState(merchant ? `mk_${merchant.id.replace(/-/g, "")}${uid().slice(0, 12)}` : "");
  const [callback, setCallback] = useState("");
  const [regenOpen, setRegenOpen] = useState(false);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text);
    toast.success("已复制到剪贴板");
  };

  const onRegen = () => {
    setApiKey(`mk_${merchant.id.replace(/-/g, "")}${uid().slice(0, 12)}`);
    toast.success("API 密钥已重新生成,旧密钥立即失效");
    setRegenOpen(false);
  };

  const sampleCurl = `curl -X POST https://api.cardhub.com/v1/order/create \\
  -H "Content-Type: application/json" \\
  -H "X-Merchant-Id: ${merchant.id}" \\
  -H "X-Api-Key: ${apiKey}" \\
  -d '{
    "productId": "p_xxx",
    "contact": "buyer@example.com",
    "qty": 1
  }'`;

  return (
    <div>
      <PageHeader
        title="API 密钥"
        subtitle="对接开放接口,实现自动化订单与库存管理"
        breadcrumb={<Link to="/merchant/account" className="link">基本信息</Link>}
        actions={<Link to="/docs/merchant-guide" className="btn-secondary"><BookOpen size={14} /> 接入文档</Link>}
      />

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Terminal size={18} className="text-brand-500" />
            <h3 className="section-title text-base">密钥信息</h3>
          </div>

          <Field label="商户 ID">
            <div className="flex items-center gap-2">
              <code className="card-secret flex-1">{merchant.id}</code>
              <button className="btn-ghost btn-sm" onClick={() => copy(merchant.id)}><Copy size={13} /> 复制</button>
            </div>
          </Field>

          <div className="mt-4">
            <Field label="API 密钥" hint="请妥善保管,切勿泄露">
              <div className="flex items-center gap-2">
                <code className="card-secret flex-1">{apiKey}</code>
                <button className="btn-ghost btn-sm" onClick={() => copy(apiKey)}><Copy size={13} /> 复制</button>
              </div>
            </Field>
          </div>

          <div className="mt-4">
            <Field label="回调地址" hint="订单状态变更将通知到此地址">
              <input className="input" value={callback} onChange={(e) => setCallback(e.target.value)} placeholder="https://your-server.com/callback" />
            </Field>
          </div>

          <button className="btn-danger mt-4" onClick={() => setRegenOpen(true)}>
            <RefreshCw size={14} /> 重新生成密钥
          </button>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-base">请求示例</h3>
            <button className="btn-ghost btn-sm" onClick={() => copy(sampleCurl)}><Copy size={13} /> 复制</button>
          </div>
          <pre className="card-secret whitespace-pre-wrap min-h-[260px] text-xs leading-relaxed">{sampleCurl}</pre>
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2">
              <Badge tone="brand">POST</Badge>
              <code className="text-xs text-ink-500 font-mono">/v1/order/create</code>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="success">GET</Badge>
              <code className="text-xs text-ink-500 font-mono">/v1/product/list</code>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="warning">GET</Badge>
              <code className="text-xs text-ink-500 font-mono">/v1/order/query</code>
            </div>
          </div>
          <p className="text-xs text-ink-400 mt-4">
            完整接口说明请参考 <Link to="/docs/merchant-guide" className="link">商户接入文档</Link>。
          </p>
        </div>
      </div>

      <Modal
        open={regenOpen}
        onClose={() => setRegenOpen(false)}
        title="重新生成密钥"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setRegenOpen(false)}>取消</button>
            <button className="btn-danger" onClick={onRegen}>确认重新生成</button>
          </>
        }
      >
        <p className="text-sm text-ink-600">重新生成后,旧密钥将<span className="text-danger font-medium">立即失效</span>,使用旧密钥的集成将无法访问。确定继续吗?</p>
      </Modal>
    </div>
  );
}
