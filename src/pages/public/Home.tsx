import { useState } from "react";
import { Link } from "react-router-dom";
import { Store, Trophy, ShieldCheck, Zap, CreditCard, Link2, Clock, TrendingUp, ArrowRight, Crown, Medal, Award, Users, Package, ShoppingCart, Wallet, Lock, FileCheck, Server } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { adminService } from "../../services/admin";
import { productService } from "../../services/product";
import { orderService } from "../../services/order";
import { compact, money, num } from "../../lib/format";
import { Progress } from "../../components/ui/Chart";
import { Tabs } from "../../components/ui/Tabs";

export function Home() {
  const [period, setPeriod] = useState<"week" | "month">("month");
  const rankings = merchantService.rankings(period).slice(0, 10);
  const stats = adminService.dashboard();
  const featured = merchantService.featured(6);
  const topProducts = productService.all().filter((p) => p.status === "on_sale").sort((a, b) => b.sold - a.sold).slice(0, 8);

  const categories = [
    { name: "卡密", desc: "充值卡、礼品卡、激活码", icon: CreditCard, count: productService.all().filter((p) => p.name.includes("卡") || p.name.includes("Gift")).length },
    { name: "账号", desc: "游戏账号、社交账号", icon: Users, count: productService.all().filter((p) => p.name.includes("账号")).length },
    { name: "软件", desc: "软件授权、序列号", icon: Package, count: productService.all().filter((p) => p.name.includes("授权") || p.name.includes("365") || p.name.includes("Adobe")).length },
    { name: "代充", desc: "会员代充、点券代充", icon: Zap, count: productService.all().filter((p) => p.name.includes("代充")).length },
    { name: "课程", desc: "教培课程、学习资料", icon: FileCheck, count: productService.all().filter((p) => p.name.includes("课")).length },
    { name: "会员", desc: "视频、音乐、网盘会员", icon: Crown, count: productService.all().filter((p) => p.name.includes("会员")).length },
  ];

  const features = [
    { icon: Zap, title: "自动发卡", desc: "支付成功即时分配卡密,7×24 小时无人值守自动交付。" },
    { icon: Wallet, title: "双轨提现", desc: "免审额度内自动到账,超额人工风控审核,资金安全可控。" },
    { icon: ShieldCheck, title: "风控保障", desc: "异常订单、高频购买、IP 频次、黑名单多重反欺诈规则。" },
    { icon: CreditCard, title: "易支付对接", desc: "标准易支付协议,MD5 签名验签,支持支付宝/微信通道。" },
    { icon: Link2, title: "独立店铺", desc: "商户拥有独立路径店铺,自定义商品、价格、装修与预售。" },
    { icon: Clock, title: "预售功能", desc: "支持定金+尾款、全款预售,到点自动发货与尾款催收。" },
  ];

  const securities = [
    { icon: Wallet, title: "资金托管", desc: "买家款项先入平台,确认交付后结算商户,保障双方权益。" },
    { icon: Lock, title: "SSL 加密", desc: "全站 HTTPS 传输加密,卡密加密存储,敏感信息脱敏展示。" },
    { icon: ShieldCheck, title: "风控规则", desc: "多维度风控规则引擎,实时拦截异常交易与恶意行为。" },
    { icon: FileCheck, title: "保证金体系", desc: "商户入驻缴纳保证金,违规先行赔付,提升买家信任。" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-800 to-brand-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 70% 60%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="container max-w-7xl py-16 md:py-24 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-xs mb-5">
              <span className="w-1.5 h-1.5 bg-success rounded-full" />
              企业级数字商品发卡中台 · 即开即用
            </div>
            <h1 className="font-serif text-3xl md:text-5xl font-bold leading-tight mb-4 text-balance">
              让每一笔数字商品交易
              <br />
              <span className="text-gold-300">安全、自动、可信赖</span>
            </h1>
            <p className="text-brand-100 text-base md:text-lg leading-relaxed mb-8 max-w-2xl">
              商户零代码 3 分钟开店,自动发卡即时交付,双轨提现灵活安全。通过易支付完成收款,113 项管理功能支撑平台高效运营。
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/onboarding" className="btn-gold btn-lg">
                <Store size={18} /> 立即入驻开店
              </Link>
              <Link to="/rankings" className="btn-secondary btn-lg bg-white/10 border-white/20 text-white hover:bg-white/20">
                <Trophy size={18} /> 查看售出排名
              </Link>
            </div>
          </div>

          {/* 核心数据 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 max-w-4xl">
            {[
              { label: "累计交易额", value: compact(stats.totalAmount), unit: "元", icon: Wallet },
              { label: "入驻商户", value: num(stats.totalMerchants), unit: "家", icon: Store },
              { label: "在售商品", value: num(stats.totalProducts), unit: "件", icon: Package },
              { label: "累计订单", value: num(stats.totalOrders), unit: "笔", icon: ShoppingCart },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 border border-white/15 rounded-md p-4 backdrop-blur-sm">
                <s.icon size={18} className="text-gold-300 mb-2" />
                <div className="font-mono text-2xl font-bold tabular">{s.value}<span className="text-sm text-brand-200 ml-1">{s.unit}</span></div>
                <div className="text-xs text-brand-200 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 售出排名榜 */}
      <section className="container max-w-7xl py-12">
        <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Trophy size={20} className="text-gold-500" />
              <h2 className="font-serif text-2xl font-bold text-ink-900">商家售出排名</h2>
            </div>
            <p className="text-sm text-ink-500">按销售额实时排名,优选优质商户</p>
          </div>
          <Tabs
            items={[{ key: "week", label: "本周榜" }, { key: "month", label: "本月榜" }]}
            active={period}
            onChange={(k) => setPeriod(k as "week" | "month")}
            className="border-0"
          />
        </div>

        <div className="card overflow-hidden">
          <table className="table-base">
            <thead>
              <tr>
                <th className="w-16 text-center">排名</th>
                <th>商户</th>
                <th className="text-right">销售额</th>
                <th className="hidden md:table-cell">市场占比</th>
                <th className="text-center hidden md:table-cell">评分</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((r) => (
                <tr key={r.merchant.id}>
                  <td className="text-center">
                    <RankBadge rank={r.rank} />
                  </td>
                  <td>
                    <Link to={`/shop/${r.merchant.code}`} className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded bg-brand-50 flex items-center justify-center text-brand-600 font-serif font-bold text-sm shrink-0">
                        {r.merchant.name.slice(0, 1)}
                      </div>
                      <div>
                        <div className="font-medium text-ink-800 hover:text-brand-600">{r.merchant.name}</div>
                        <div className="text-xs text-ink-400">LV{r.merchant.level} · {r.merchant.type === "enterprise" ? "企业" : "个人"}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="text-right font-mono tabular text-ink-900 font-medium">{money(r.amount)}</td>
                  <td className="hidden md:table-cell">
                    <div className="w-32">
                      <Progress value={(r.amount / rankings[0].amount) * 100} label={compact(r.sales) + "单"} />
                    </div>
                  </td>
                  <td className="text-center hidden md:table-cell">
                    <span className="inline-flex items-center gap-1 text-gold-500 font-mono text-sm font-medium">
                      <TrendingUp size={12} /> {r.rating.toFixed(1)}
                    </span>
                  </td>
                  <td className="text-right">
                    <Link to={`/shop/${r.merchant.code}`} className="link text-xs inline-flex items-center gap-0.5">
                      进店 <ArrowRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="text-right mt-3">
          <Link to="/rankings" className="link text-sm">查看完整榜单 →</Link>
        </div>
      </section>

      {/* 热门分类 */}
      <section className="bg-white border-y border-ink-200 py-12">
        <div className="container max-w-7xl">
          <div className="text-center mb-8">
            <h2 className="font-serif text-2xl font-bold text-ink-900 mb-1">热门商品分类</h2>
            <p className="text-sm text-ink-500">覆盖六大数字商品类目,满足多样交易需求</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((c) => (
              <Link key={c.name} to="/categories" className="card card-hover p-5 text-center group">
                <div className="w-12 h-12 mx-auto rounded-md bg-brand-50 flex items-center justify-center mb-3 group-hover:bg-brand-100 transition-colors">
                  <c.icon size={22} className="text-brand-600" />
                </div>
                <div className="font-medium text-ink-800 text-sm">{c.name}</div>
                <div className="text-xs text-ink-400 mt-1 line-clamp-2">{c.desc}</div>
                <div className="text-xs text-brand-500 mt-2 font-mono">{c.count} 件商品</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 热销商品 */}
      <section className="container max-w-7xl py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink-900 mb-1">热销商品</h2>
            <p className="text-sm text-ink-500">平台销量领先的热门数字商品</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {topProducts.map((p) => {
            const m = merchantService.getById(p.merchantId);
            return (
              <Link key={p.id} to={`/shop/${m?.code}/product/${p.id}`} className="card card-hover overflow-hidden group">
                <div className="aspect-[4/3] bg-gradient-to-br from-brand-50 to-ink-100 flex items-center justify-center relative">
                  <Package size={36} className="text-brand-300" />
                  {p.isPresale && <span className="absolute top-2 left-2 badge bg-gold-400 text-white">预售</span>}
                </div>
                <div className="p-3">
                  <div className="text-xs text-ink-400 mb-1 truncate">{m?.name}</div>
                  <h3 className="text-sm font-medium text-ink-800 line-clamp-2 group-hover:text-brand-600 mb-2">{p.name}</h3>
                  <div className="flex items-end justify-between">
                    <div className="font-mono text-lg text-brand-600 font-bold tabular">{money(p.price)}</div>
                    <div className="text-xs text-ink-400">售 {compact(p.sold)}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 推荐商户 */}
      <section className="bg-white border-y border-ink-200 py-12">
        <div className="container max-w-7xl">
          <div className="text-center mb-8">
            <h2 className="font-serif text-2xl font-bold text-ink-900 mb-1">推荐商户</h2>
            <p className="text-sm text-ink-500">高信誉、高销量的精选入驻商户</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map((m) => (
              <Link key={m.id} to={`/shop/${m.code}`} className="card card-hover p-5 group">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-md bg-brand-800 flex items-center justify-center text-white font-serif font-bold text-lg shrink-0">
                    {m.name.slice(0, 1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-ink-800 group-hover:text-brand-600 truncate">{m.name}</h3>
                      <span className="badge bg-gold-50 text-gold-600 border border-gold-200">LV{m.level}</span>
                    </div>
                    <div className="text-xs text-ink-400 mt-0.5">{m.type === "enterprise" ? "企业商户" : "个人商户"} · 信誉 {m.creditScore}</div>
                  </div>
                </div>
                <p className="text-xs text-ink-500 line-clamp-2 mb-3">{m.intro}</p>
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-ink-100">
                  <div>
                    <div className="font-mono text-sm text-ink-900 font-medium tabular">{compact(m.totalSales)}</div>
                    <div className="text-[10px] text-ink-400">销量</div>
                  </div>
                  <div>
                    <div className="font-mono text-sm text-ink-900 font-medium tabular">{compact(m.totalAmount)}</div>
                    <div className="text-[10px] text-ink-400">销售额</div>
                  </div>
                  <div>
                    <div className="font-mono text-sm text-gold-500 font-medium tabular">{m.rating.toFixed(1)}</div>
                    <div className="text-[10px] text-ink-400">评分</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 平台特性 */}
      <section className="container max-w-7xl py-12">
        <div className="text-center mb-8">
          <h2 className="font-serif text-2xl font-bold text-ink-900 mb-1">平台核心特性</h2>
          <p className="text-sm text-ink-500">六大能力支撑数字商品交易全流程</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div key={f.title} className="card p-5 hover:shadow-card-hover transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-md bg-brand-50 flex items-center justify-center shrink-0">
                  <f.icon size={20} className="text-brand-600" />
                </div>
                <div>
                  <h3 className="font-medium text-ink-800 mb-1">{f.title}</h3>
                  <p className="text-xs text-ink-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 安全保障 */}
      <section className="bg-brand-800 text-white py-12">
        <div className="container max-w-7xl">
          <div className="text-center mb-8">
            <h2 className="font-serif text-2xl font-bold mb-1">四重安全保障</h2>
            <p className="text-sm text-brand-200">企业级安全体系,守护每一笔交易</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {securities.map((s) => (
              <div key={s.title} className="bg-white/10 border border-white/15 rounded-md p-5">
                <s.icon size={24} className="text-gold-300 mb-3" />
                <h3 className="font-medium mb-1">{s.title}</h3>
                <p className="text-xs text-brand-200 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 入驻引导 */}
      <section className="container max-w-7xl py-12">
        <div className="card overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="p-8 md:p-10">
              <h2 className="font-serif text-2xl font-bold text-ink-900 mb-3">三步开启你的发卡生意</h2>
              <p className="text-sm text-ink-500 mb-6">提交资质、缴纳保证金、通过审核,即可拥有独立路径店铺,开始自动发卡。</p>
              <div className="space-y-4">
                {[
                  { step: "01", title: "注册账号并选择入驻类型", desc: "个人或企业商户,填写基本信息" },
                  { step: "02", title: "提交资质并缴纳保证金", desc: "上传身份/营业执照,完成保证金缴纳" },
                  { step: "03", title: "审核通过即开通店铺", desc: "获得独立路径店铺,配置商品开售" },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-md bg-brand-800 text-white font-serif font-bold text-sm flex items-center justify-center shrink-0">
                      {s.step}
                    </div>
                    <div>
                      <div className="font-medium text-ink-800 text-sm">{s.title}</div>
                      <div className="text-xs text-ink-400 mt-0.5">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/onboarding" className="btn-primary mt-6">
                <Store size={16} /> 立即申请入驻 <ArrowRight size={14} />
              </Link>
            </div>
            <div className="bg-brand-700 p-8 md:p-10 text-white flex flex-col justify-center">
              <Server size={32} className="text-gold-300 mb-4" />
              <h3 className="font-serif text-xl font-bold mb-3">企业级运营中台</h3>
              <p className="text-sm text-brand-100 leading-relaxed mb-4">
                平台管理员拥有 113 项管理功能,覆盖用户、商户、商品、订单、财务、支付、风控、内容、营销、系统、权限、日志、统计、安全、开发者等 17 大模块。
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[{ v: "113", l: "管理功能" }, { v: "17", l: "功能模块" }, { v: "7×24", l: "自动发卡" }].map((x) => (
                  <div key={x.l} className="bg-white/10 rounded p-3 text-center">
                    <div className="font-mono text-xl font-bold tabular text-gold-300">{x.v}</div>
                    <div className="text-[10px] text-brand-200 mt-0.5">{x.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="inline-flex w-7 h-7 rounded-full bg-gold-400 text-white items-center justify-center"><Crown size={14} /></span>;
  if (rank === 2) return <span className="inline-flex w-7 h-7 rounded-full bg-ink-300 text-white items-center justify-center"><Medal size={14} /></span>;
  if (rank === 3) return <span className="inline-flex w-7 h-7 rounded-full bg-gold-600 text-white items-center justify-center"><Award size={14} /></span>;
  return <span className="font-mono text-sm text-ink-500 tabular">{rank}</span>;
}
