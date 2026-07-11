import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Banknote, Info, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { financeService } from "../../services/finance";
import { adminService } from "../../services/admin";
import type { WithdrawChannel } from "../../types";
import { money } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { Field, Select } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

const CHANNEL_OPTIONS = [
  { label: "支付宝", value: "alipay" },
  { label: "微信", value: "wechat" },
  { label: "银行卡", value: "bank" },
];

export function MerchantWithdraw() {
  const { merchant, refreshMerchant } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [available, setAvailable] = useState(0);
  const [autoLimit, setAutoLimit] = useState(500);
  const [amount, setAmount] = useState("");
  const [channel, setChannel] = useState<WithdrawChannel>("alipay");
  const [account, setAccount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!merchant) return;
    setAvailable(financeService.wallet(merchant.id).available);
    setAutoLimit(adminService.config().autoWithdrawLimit || 500);
  }, [merchant?.id]);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const amt = Number(amount) || 0;
  const isAuto = amt <= autoLimit;

  const onSubmit = async () => {
    if (amt <= 0) { toast.error("请输入有效提现金额"); return; }
    if (amt > available) { toast.error("提现金额不能超过可用余额"); return; }
    if (!account.trim()) { toast.error("请填写收款账户"); return; }
    setSubmitting(true);
    try {
      const rec = await financeService.requestWithdraw(merchant.id, amt, channel, account.trim());
      refreshMerchant();
      if (rec.status === "auto_pending" || rec.status === "paid") {
        toast.success("自动提现处理中,资金即将到账");
      } else {
        toast.info("已提交,等待平台审核");
      }
      navigate("/merchant/finance/withdraw/records");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "提现失败");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="申请提现"
        subtitle="将可用余额提现到指定收款账户"
        breadcrumb={<Link to="/merchant/finance" className="link inline-flex items-center gap-1"><ArrowLeft size={12} /> 钱包余额</Link>}
      />

      <div className="card p-6 space-y-5">
        <div className="flex items-center justify-between p-4 bg-brand-50 rounded border border-brand-200">
          <div className="flex items-center gap-2">
            <Banknote size={20} className="text-brand-500" />
            <span className="text-sm text-ink-600">可用余额</span>
          </div>
          <span className="font-mono text-xl text-brand-700 font-semibold tabular">{money(available)}</span>
        </div>

        <Field label="提现金额(元)" required hint={`最大可提现 ${money(available)}`}>
          <input type="number" step="0.01" min="0" max={available} className="input" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="收款方式" required>
            <Select value={channel} onChange={(v) => setChannel(v as WithdrawChannel)} options={CHANNEL_OPTIONS} />
          </Field>
          <Field label="收款账户" required hint="支付宝账号/微信号/银行卡号">
            <input className="input" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="请输入收款账户" />
          </Field>
        </div>

        <div className="flex items-start gap-2 p-3 bg-ink-50 rounded border border-ink-200">
          <Info size={16} className="text-info mt-0.5 shrink-0" />
          <div className="text-xs text-ink-500 leading-relaxed">
            自动到账规则:提现金额 ≤ <span className="font-mono text-ink-700">¥{autoLimit}</span> 自动到账,超出需人工审核。
            {amt > 0 && (
              <span className={`ml-1 ${isAuto ? "text-success" : "text-warning"}`}>
                当前将{isAuto ? "自动到账" : "进入人工审核"}
              </span>
            )}
          </div>
        </div>

        <button className="btn-primary" disabled={submitting} onClick={onSubmit}>
          <Banknote size={16} /> {submitting ? "处理中..." : "确认提现"}
        </button>
      </div>

      <p className="text-xs text-ink-400 mt-4">提现记录可在「提现记录」页查看,人工审核一般 1-3 个工作日完成。</p>
    </div>
  );
}
