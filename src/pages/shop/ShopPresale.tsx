import { Link, useParams } from "react-router-dom";
import { Package, Calendar, Users, Coins, ChevronRight } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { productService } from "../../services/product";
import { storage, KEYS } from "../../services/storage";
import type { Presale, Product } from "../../types";
import { money, fmtDate, compact } from "../../lib/format";
import { EmptyState } from "../../components/ui/EmptyState";

export function ShopPresale() {
  const { merchantCode = "" } = useParams();
  const merchant = merchantService.getByCode(merchantCode);

  if (!merchant) {
    return (
      <EmptyState
        title="店铺不存在"
        hint="该店铺路径码无效"
        action={<Link to="/" className="btn-primary">返回首页</Link>}
      />
    );
  }

  const presaleProducts = productService
    .list({ merchantId: merchant.id, presale: true, pageSize: 100 })
    .rows.filter((p) => p.status === "on_sale");
  const presales = storage.get<Presale[]>(KEYS.presales, []);
  const presaleOf = (p: Product): Presale | null =>
    presales.find((ps) => ps.productId === p.id) || null;

  if (presaleProducts.length === 0) {
    return (
      <div className="container max-w-7xl py-10">
        <EmptyState
          title="暂无预售商品"
          hint="该店铺暂未开启预售,请稍后再来"
          action={<Link to={`/shop/${merchantCode}`} className="btn-primary">返回店铺</Link>}
        />
      </div>
    );
  }

  return (
    <div className="bg-canvas min-h-screen">
      <div className="bg-gradient-to-r from-brand-800 to-brand-700 text-white">
        <div className="container max-w-7xl py-6">
          <div className="text-xs text-brand-200 mb-1 flex items-center gap-1">
            <Link to={`/shop/${merchantCode}`} className="hover:underline">{merchant.name}</Link>
            <ChevronRight size={11} className="inline" />
            <span>预售商品</span>
          </div>
          <h1 className="font-serif text-2xl font-bold">预售专区</h1>
          <p className="text-brand-100 text-sm mt-1">抢先预定,开售自动发货</p>
        </div>
      </div>

      <div className="container max-w-7xl py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {presaleProducts.map((p) => {
            const ps = presaleOf(p);
            const depositRate = ps?.depositRate ?? 0.2;
            const startAt = ps?.startAt ?? p.createdAt;
            const booked = ps?.booked ?? 0;
            const deposit = +(p.price * depositRate).toFixed(2);
            return (
              <div key={p.id} className="card card-hover overflow-hidden flex flex-col">
                <Link
                  to={`/shop/${merchantCode}/product/${p.id}`}
                  className="aspect-[16/9] bg-gradient-to-br from-gold-50 to-brand-50 flex items-center justify-center relative"
                >
                  <Package size={36} className="text-gold-400" />
                  <span className="absolute top-2 left-2 badge bg-gold-400 text-white">预售</span>
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="text-sm font-medium text-ink-800 line-clamp-2 mb-2">{p.name}</h3>
                  <div className="flex items-end gap-2 mb-3 flex-wrap">
                    <span className="font-mono text-lg text-brand-600 font-bold tabular">{money(p.price)}</span>
                    <span className="text-xs text-gold-600">
                      定金 {money(deposit)} ({(depositRate * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs text-ink-500 mb-4">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} /> 开售时间:
                      <span className="font-mono text-ink-700">{fmtDate(startAt, false)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users size={12} /> 已预定:
                      <span className="font-mono text-ink-700">{compact(booked)}</span> 人
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Coins size={12} /> 尾款:
                      <span className="font-mono text-ink-700">{money(+(p.price - deposit).toFixed(2))}</span>
                    </div>
                  </div>
                  <Link
                    to={`/shop/${merchantCode}/product/${p.id}`}
                    className="btn btn-gold btn-sm mt-auto"
                  >
                    预定
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
