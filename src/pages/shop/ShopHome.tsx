import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Package, Star, ShieldCheck, TrendingUp, Megaphone, Flag, Heart } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { productService } from "../../services/product";
import { money, compact, num } from "../../lib/format";
import { EmptyState } from "../../components/ui/EmptyState";
import { Tabs } from "../../components/ui/Tabs";
import { useToast } from "../../components/ui/Toast";

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-current text-gold-400" : "text-ink-300"} />
      ))}
    </span>
  );
}

export function ShopHome() {
  const { merchantCode = "" } = useParams();
  const toast = useToast();
  const [tab, setTab] = useState("onsale");

  const merchant = merchantService.getByCode(merchantCode);

  if (!merchant) {
    return (
      <EmptyState
        title="店铺不存在"
        hint="该店铺路径码无效或商户已下线,请返回首页重新查找。"
        action={<Link to="/" className="btn-primary">返回首页</Link>}
      />
    );
  }

  const allOnSale = productService.onSaleByMerchant(merchant.id);
  const onsale = allOnSale.filter((p) => !p.isPresale);
  const presale = allOnSale.filter((p) => p.isPresale);
  const list = tab === "presale" ? presale : tab === "all" ? allOnSale : onsale;

  return (
    <div className="bg-canvas min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-brand-800 to-brand-700 text-white">
        <div className="container max-w-7xl py-8">
          <div className="flex items-start gap-5 flex-wrap">
            <div className="w-16 h-16 rounded-md bg-white/15 border border-white/20 flex items-center justify-center font-serif font-bold text-2xl shrink-0">
              {merchant.name.slice(0, 1)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-serif text-2xl font-bold">{merchant.name}</h1>
                <span className="badge bg-gold-400 text-white">LV{merchant.level}</span>
                {merchant.type === "enterprise" && (
                  <span className="badge bg-white/15 text-white border border-white/20">企业商户</span>
                )}
              </div>
              <p className="text-brand-100 text-sm mt-2 line-clamp-2 max-w-2xl">{merchant.intro}</p>
              <div className="flex items-center gap-5 mt-3 text-sm flex-wrap">
                <span className="inline-flex items-center gap-1.5">
                  <Star size={14} className="fill-current text-gold-400" />
                  <span className="font-mono">{merchant.rating.toFixed(1)}</span>
                  <span className="text-brand-200">({num(merchant.ratingCount)} 评价)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-brand-100">
                  <ShieldCheck size={14} /> 信誉 <span className="font-mono">{merchant.creditScore}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-brand-100">
                  <TrendingUp size={14} /> 累计销量 <span className="font-mono">{compact(merchant.totalSales)}</span>
                </span>
              </div>
            </div>
            <button
              className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={() => toast.success("已关注店铺")}
            >
              <Heart size={16} /> 关注
            </button>
          </div>
        </div>
      </div>

      {/* Notice */}
      {merchant.notice && (
        <div className="bg-gold-50 border-b border-gold-200">
          <div className="container max-w-7xl py-2 flex items-center gap-2 text-sm text-gold-700">
            <Megaphone size={15} className="shrink-0" />
            <span className="line-clamp-1">{merchant.notice}</span>
          </div>
        </div>
      )}

      {/* Products */}
      <div className="container max-w-7xl py-5">
        <Tabs
          items={[
            { key: "onsale", label: "在售", count: onsale.length },
            { key: "presale", label: "预售", count: presale.length },
            { key: "all", label: "全部", count: allOnSale.length },
          ]}
          active={tab}
          onChange={setTab}
          className="mb-5"
        />

        {list.length === 0 ? (
          <EmptyState title="暂无商品" hint="该分类下暂未上架商品" />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {list.map((p) => (
              <div key={p.id} className="card card-hover overflow-hidden flex flex-col">
                <Link
                  to={`/shop/${merchantCode}/product/${p.id}`}
                  className="aspect-[4/3] bg-gradient-to-br from-brand-50 to-ink-100 flex items-center justify-center relative"
                >
                  <Package size={36} className="text-brand-300" />
                  {p.isPresale && <span className="absolute top-2 left-2 badge bg-gold-400 text-white">预售</span>}
                </Link>
                <div className="p-3 flex flex-col flex-1">
                  <h3 className="text-sm font-medium text-ink-800 line-clamp-2 mb-2">{p.name}</h3>
                  <div className="flex items-end gap-2 mb-1">
                    <span className="font-mono text-lg text-brand-600 font-bold tabular">{money(p.price)}</span>
                    {p.originalPrice && (
                      <span className="text-xs text-ink-400 line-through">{money(p.originalPrice)}</span>
                    )}
                  </div>
                  <div className="text-xs text-ink-400 flex items-center gap-3 mb-3">
                    <span>库存 <span className="font-mono">{p.stock}</span></span>
                    <span>已售 <span className="font-mono">{compact(p.sold)}</span></span>
                  </div>
                  <Link
                    to={`/shop/${merchantCode}/product/${p.id}`}
                    className="btn btn-primary btn-sm mt-auto"
                  >
                    立即购买
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-5 border-t border-ink-200 flex items-center justify-between text-xs text-ink-500 flex-wrap gap-2">
          <span>
            商户联系方式:<span className="font-mono text-ink-700 ml-1">{merchant.contact}</span>
          </span>
          <button className="link inline-flex items-center gap-1" onClick={() => toast.info("已收到举报,平台将核实")}>
            <Flag size={12} /> 举报店铺
          </button>
        </div>
      </div>
    </div>
  );
}
