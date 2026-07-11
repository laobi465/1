import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Store, User as UserIcon, Building2, Check, ArrowLeft, ArrowRight, LogIn, ShieldCheck, Clock, FileCheck } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { merchantService } from "../../services/merchant";
import { useToast } from "../../components/ui/Toast";
import type { MerchantType } from "../../types";

const STEPS = [
  { n: 1, label: "注册账号" },
  { n: 2, label: "选择类型" },
  { n: 3, label: "资质信息" },
  { n: 4, label: "提交申请" },
];

export function Onboarding() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<MerchantType>("personal");
  const [contact, setContact] = useState("");
  const [intro, setIntro] = useState("");
  const [idCard, setIdCard] = useState("");
  const [license, setLicense] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // 未登录提示
  if (!user) {
    return (
      <div className="container max-w-2xl py-16">
        <div className="card p-10 text-center">
          <div className="w-14 h-14 rounded-full bg-brand-50 flex items-center justify-center mx-auto mb-4">
            <LogIn size={28} className="text-brand-600" />
          </div>
          <h2 className="font-serif text-xl font-bold text-ink-900 mb-2">请先登录账号</h2>
          <p className="text-sm text-ink-500 mb-6">申请商户入驻需要先登录已注册的账号,如未注册请先完成注册。</p>
          <div className="flex gap-2 justify-center">
            <Link to="/login?from=/onboarding" className="btn-primary">
              <LogIn size={16} /> 登录账号
            </Link>
            <Link to="/register" className="btn-secondary">立即注册</Link>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="container max-w-2xl py-16">
        <div className="card p-10 text-center">
          <div className="w-14 h-14 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <Check size={30} className="text-success" />
          </div>
          <h2 className="font-serif text-xl font-bold text-ink-900 mb-2">入驻申请已提交</h2>
          <p className="text-sm text-ink-500 mb-2">您的商户入驻申请已成功提交,平台将在 1-3 个工作日内完成审核。</p>
          <p className="text-xs text-ink-400 mb-6">审核通过后即可登录商户后台配置商品并开售,期间请保持联系方式畅通。</p>
          <div className="rounded-md border border-ink-200 bg-ink-50/60 p-4 mb-6 text-left">
            <Row label="店铺名称" value={name} />
            <Row label="店铺路径码" value={code} mono />
            <Row label="入驻类型" value={type === "enterprise" ? "企业商户" : "个人商户"} />
            <Row label="申请状态" value="待审核" />
          </div>
          <div className="flex gap-2 justify-center">
            <Link to="/merchant" className="btn-primary">
              <Store size={16} /> 前往商户后台
            </Link>
            <Link to="/" className="btn-ghost">返回首页</Link>
          </div>
        </div>
      </div>
    );
  }

  const next = () => {
    if (step === 2 && !type) {
      toast.error("请选择入驻类型");
      return;
    }
    if (step === 3) {
      if (!name) return toast.error("请填写店铺名称");
      if (!code) return toast.error("请填写店铺路径码");
      if (!/^[a-z0-9-]{3,20}$/i.test(code)) return toast.error("路径码仅支持字母、数字、短横线,3-20 位");
      if (merchantService.getByCode(code)) return toast.error("该店铺路径码已被占用,请更换");
      if (!contact) return toast.error("请填写联系方式");
      if (type === "personal" && !idCard) return toast.error("请填写身份证号");
      if (type === "enterprise" && !license) return toast.error("请填写营业执照编号");
    }
    setStep(Math.min(4, step + 1));
  };
  const back = () => setStep(Math.max(1, step - 1));

  const submit = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      await merchantService.applyOnboarding({
        userId: user.id,
        name,
        code,
        type,
        contact,
        intro,
        idCard: type === "personal" ? idCard : undefined,
        license: type === "enterprise" ? license : undefined,
      });
      toast.success("入驻申请提交成功");
      setDone(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "提交失败,请重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container max-w-3xl py-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-3 py-1 text-xs mb-3">
          <Store size={14} /> 商户入驻
        </div>
        <h1 className="font-serif text-2xl font-bold text-ink-900 mb-1">开启你的发卡生意</h1>
        <p className="text-sm text-ink-500">四步完成入驻申请,审核通过即可拥有独立店铺</p>
      </div>

      {/* 步骤条 */}
      <div className="card p-5 mb-6">
        <div className="flex items-center">
          {STEPS.map((s, i) => (
            <div key={s.n} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    step > s.n
                      ? "bg-success text-white"
                      : step === s.n
                      ? "bg-brand-500 text-white"
                      : "bg-ink-100 text-ink-400"
                  }`}
                >
                  {step > s.n ? <Check size={16} /> : s.n}
                </div>
                <span className={`text-xs mt-1.5 ${step >= s.n ? "text-ink-800 font-medium" : "text-ink-400"}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 -mt-5 ${step > s.n ? "bg-success" : "bg-ink-200"}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6 md:p-8">
        {/* 步骤 1:账号确认 */}
        {step === 1 && (
          <div>
            <StepTitle icon={<UserIcon size={18} />} title="确认账号信息" desc="使用当前登录账号作为商户主账号" />
            <div className="rounded-md border border-ink-200 bg-ink-50/60 p-4 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-brand-500 flex items-center justify-center text-white font-medium">
                {user.nickname.slice(0, 1)}
              </div>
              <div>
                <div className="font-medium text-ink-800">{user.nickname}</div>
                <div className="text-xs text-ink-400">{user.account}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-ink-500">
              <Tip icon={<ShieldCheck size={16} />} text="资质审核保障" />
              <Tip icon={<Clock size={16} />} text="1-3 个工作日" />
              <Tip icon={<FileCheck size={16} />} text="独立路径店铺" />
            </div>
          </div>
        )}

        {/* 步骤 2:选择类型 */}
        {step === 2 && (
          <div>
            <StepTitle icon={<Building2 size={18} />} title="选择入驻类型" desc="不同类型需要提交不同的资质材料" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TypeCard
                active={type === "personal"}
                onClick={() => setType("personal")}
                icon={<UserIcon size={22} />}
                title="个人商户"
                desc="适合个人经营者,需提供身份证信息,保证金 1000 元起。"
              />
              <TypeCard
                active={type === "enterprise"}
                onClick={() => setType("enterprise")}
                icon={<Building2 size={22} />}
                title="企业商户"
                desc="适合公司主体,需提供营业执照,可享更低费率与更高额度。"
              />
            </div>
          </div>
        )}

        {/* 步骤 3:资质信息 */}
        {step === 3 && (
          <div className="space-y-4">
            <StepTitle icon={<FileCheck size={18} />} title="填写资质信息" desc="请如实填写,审核结果将通过站内通知告知" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">店铺名称 <span className="text-danger">*</span></label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="如:极数工坊" />
              </div>
              <div>
                <label className="label">店铺路径码 <span className="text-danger">*</span></label>
                <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="字母/数字/短横线,3-20 位" />
                <p className="mt-1 text-xs text-ink-400">将作为店铺访问路径:/shop/{code || "your-code"}</p>
              </div>
              <div>
                <label className="label">联系方式 <span className="text-danger">*</span></label>
                <input className="input" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="邮箱或手机号" />
              </div>
              <div>
                <label className="label">{type === "enterprise" ? "营业执照编号" : "身份证号"} <span className="text-danger">*</span></label>
                {type === "enterprise" ? (
                  <input className="input" value={license} onChange={(e) => setLicense(e.target.value)} placeholder="统一社会信用代码" />
                ) : (
                  <input className="input" value={idCard} onChange={(e) => setIdCard(e.target.value)} placeholder="18 位身份证号" />
                )}
              </div>
            </div>
            <div>
              <label className="label">店铺简介</label>
              <textarea
                className="input min-h-[80px] resize-y"
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                placeholder="简要介绍店铺主营商品与特色"
              />
            </div>
          </div>
        )}

        {/* 步骤 4:确认提交 */}
        {step === 4 && (
          <div>
            <StepTitle icon={<ShieldCheck size={18} />} title="确认申请信息" desc="请核对以下信息,确认无误后提交申请" />
            <div className="rounded-md border border-ink-200 divide-y divide-ink-100">
              <Row label="主账号" value={user.account} />
              <Row label="店铺名称" value={name} />
              <Row label="店铺路径码" value={`/shop/${code}`} mono />
              <Row label="入驻类型" value={type === "enterprise" ? "企业商户" : "个人商户"} />
              <Row label="联系方式" value={contact} />
              <Row label="资质编号" value={type === "enterprise" ? license : idCard} mono />
              <Row label="店铺简介" value={intro || "-"} />
            </div>
            <p className="text-xs text-ink-400 mt-3">
              提交后平台管理员将审核您的资质,通过后即可登录商户后台配置商品并开售。
            </p>
          </div>
        )}

        {/* 步骤导航 */}
        <div className="flex justify-between mt-8 pt-5 border-t border-ink-100">
          {step > 1 ? (
            <button onClick={back} className="btn-ghost">
              <ArrowLeft size={16} /> 上一步
            </button>
          ) : (
            <Link to="/" className="btn-ghost">
              <ArrowLeft size={16} /> 暂不申请
            </Link>
          )}
          {step < 4 ? (
            <button onClick={next} className="btn-primary">
              下一步 <ArrowRight size={16} />
            </button>
          ) : (
            <button onClick={submit} className="btn-primary" disabled={submitting}>
              {submitting ? "提交中..." : "提交申请"} <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StepTitle({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="w-10 h-10 rounded-md bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">{icon}</div>
      <div>
        <h3 className="font-serif text-lg font-semibold text-ink-900">{title}</h3>
        <p className="text-xs text-ink-500 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

function TypeCard({ active, onClick, icon, title, desc }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left p-5 rounded-md border transition-all ${
        active ? "border-brand-500 bg-brand-50/50 ring-1 ring-brand-500/30" : "border-ink-200 hover:border-brand-300"
      }`}
    >
      <div className={`w-11 h-11 rounded flex items-center justify-center mb-3 ${active ? "bg-brand-500 text-white" : "bg-ink-100 text-ink-500"}`}>
        {icon}
      </div>
      <div className="flex items-center gap-2">
        <span className="font-medium text-ink-800">{title}</span>
        {active && <Check size={15} className="text-brand-600" />}
      </div>
      <p className="text-xs text-ink-500 mt-1 leading-relaxed">{desc}</p>
    </button>
  );
}

function Tip({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-1.5 justify-center rounded border border-ink-200 py-2">
      <span className="text-brand-500">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className="text-xs text-ink-500">{label}</span>
      <span className={`text-sm text-ink-800 ${mono ? "font-mono" : ""}`}>{value || "-"}</span>
    </div>
  );
}
