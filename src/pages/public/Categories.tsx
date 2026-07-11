import { useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, Users, Package, Zap, FileCheck, Crown, PackageOpen, ArrowRight } from "lucide-react";
import { productService } from "../../services/product";
import { merchantService } from "../../services/merchant";
import { money, compact } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { Tabs } from "../../components/ui/Tabs";
import { EmptyState } from "../../components/ui/EmptyState";
import type { Product } from "../../types";

interface Cat {
  key: string;
  name: string;
  desc: string;
  icon: typeof CreditCard;
  match: (p: Product) => boolean;
}

const CATEGORIES: Cat[] = [
  {
    key: "kami",
    name: "卡密",
    desc: "充值卡、礼品卡、激活码",
    icon: CreditCard,
    match: (p) => p.name.includes("卡") || p.name.includes("Gift"),
  },
  {
    key: "account",
    name: "账号",
    desc: "游戏账号、社交账号",
    icon: Users,
    match: (p) => p.name.includes("账号"),
  },
  {
    key: "software",
    name: "软件",
    desc: "软件授权、序列号",
    icon: Package,
    match: (p) => p.name.includes("授权") || p.name.includes("365") || p.name.includes("Adobe"),
  },
  {
    key: "recharge",
    name: "代充",
    desc: "会员代充、点券代充",
    icon: Zap,
    match: (p) => p.name.includes("代充"),
  },
  {
    key: "course",
    name: "课程",
    desc: "教培课程、学习资料",
    icon: FileCheck,
    match: (p) => p.name.includes("课"),
  },
  {
    key: "vip",
    name: "会员",
    desc: "视频、音乐、网盘会员",
    icon: Crown,
    match: (p) => p.name.includes("会员"),
  },
];

export function Categories() {
  const [active, setActive] = useState("all");
  const allProducts = productService.all().filter((p) => p.status === "on_sale");

  const visibleCats = active === "all" ? CATEGORIES : CATEGORIES.filter((c) => c.key === active);

  const tabItems = [
    { key: "all", label: "全部", count: allProducts.length },
    ...CATEGORIES.map((c) => ({
      key: c.key,
      label: c.name,
      count: allProducts.filter(c.match).length,
    })),
  ];

  return (
    <div className="container max-w-7xl py-8">
      <PageHeader
        title="商品分类"
        subtitle="覆盖六大数字商品类目,满足多样交易需求"
        breadcrumb={<Link to="/" className="link">首页</Link>}
      />

      <Tabs items={tabItems} active={active} onChange={setActive} className="mb-6" />

      <div className="space-y-8">
        {visibleCats.map((c) => {
          const items = allProducts.filter(c.match);
          return (
            <section key={c.key}>
              <div className="card p-5 mb-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-md bg-brand-50 flex items-center justify-center shrink-0">
                  <c.icon size={24} className="text-brand-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-lg font-semibold text-ink-900">{c.name}</h2>
                    <span className="text-xs text-brand-500 font-mono">{items.length} 件商品</span>
                  </div>
                  <p className="text-xs text-ink-500 mt-0.5">{c.desc}</p>
                </div>
              </div>

              {items.length === 0 ? (
                <EmptyState
                  title="暂无在售商品"
                  hint="该分类下暂时没有商品,请稍后再来查看"
                  icon={<PackageOpen size={40} strokeWidth={1.2} />}
                />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {items.map((p) => {
                    const m = merchantService.getById(p.merchantId);
                    return (
                      <Link
                        key={p.id}
                        to={`/shop/${m?.code}/product/${p.id}`}
                        className="card card-hover overflow-hidden group"
                      >
                        <div className="aspect-[4/3] bg-gradient-to-br from-brand-50 to-ink-100 flex items-center justify-center relative">
                          <Package size={36} className="text-brand-300" />
                          {p.isPresale && (
                            <span className="absolute top-2 left-2 badge bg-gold-400 text-white">预售</span>
                          )}
                        </div>
                        <div className="p-3">
                          <div className="text-xs text-ink-400 mb-1 truncate">{m?.name}</div>
                          <h3 className="text-sm font-medium text-ink-800 line-clamp-2 group-hover:text-brand-600 mb-2">
                            {p.name}
                          </h3>
                          <div className="flex items-end justify-between">
                            <div className="font-mono text-lg text-brand-600 font-bold tabular">{money(p.price)}</div>
                            <div className="text-xs text-ink-400">售 {compact(p.sold)}</div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="text-center mt-10">
        <Link to="/" className="btn-ghost btn-sm">
          返回首页 <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
