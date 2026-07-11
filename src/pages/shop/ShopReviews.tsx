import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Star, MessageSquare, ChevronRight } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { productService } from "../../services/product";
import { fromNow } from "../../lib/format";
import { EmptyState } from "../../components/ui/EmptyState";
import { Pagination } from "../../components/ui/Pagination";

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-current text-gold-400" : "text-ink-300"} />
      ))}
    </span>
  );
}

const PAGE_SIZE = 10;

export function ShopReviews() {
  const { merchantCode = "" } = useParams();
  const [page, setPage] = useState(1);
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

  const all = productService.reviewsByMerchant(merchant.id);
  const total = all.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const rows = all.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const avg = total ? all.reduce((s, r) => s + r.rating, 0) / total : 0;

  return (
    <div className="bg-canvas min-h-screen">
      <div className="bg-gradient-to-r from-brand-800 to-brand-700 text-white">
        <div className="container max-w-7xl py-6">
          <div className="text-xs text-brand-200 mb-1 flex items-center gap-1">
            <Link to={`/shop/${merchantCode}`} className="hover:underline">{merchant.name}</Link>
            <ChevronRight size={11} className="inline" />
            <span>评价中心</span>
          </div>
          <h1 className="font-serif text-2xl font-bold">店铺评价</h1>
        </div>
      </div>

      <div className="container max-w-7xl py-6">
        {/* Summary */}
        <div className="card p-6 mb-6 flex items-center gap-8 flex-wrap">
          <div className="text-center">
            <div className="font-mono text-4xl font-bold text-gold-500 tabular">{avg.toFixed(1)}</div>
            <div className="mt-1 flex justify-center"><Stars value={avg} size={16} /></div>
          </div>
          <div className="text-sm text-ink-500">
            共 <span className="font-mono text-ink-800 font-medium">{total}</span> 条评价
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={<MessageSquare size={40} strokeWidth={1.2} />}
            title="暂无评价"
            hint="该店铺暂未收到买家评价"
          />
        ) : (
          <div className="space-y-3">
            {rows.map((r) => {
              const p = productService.get(r.productId);
              return (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-medium">
                        {r.nickname.slice(0, 1)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-ink-800">{r.nickname}</div>
                        <Stars value={r.rating} size={12} />
                      </div>
                    </div>
                    <span className="text-xs text-ink-400">{fromNow(r.createdAt)}</span>
                  </div>
                  <p className="text-sm text-ink-600 mb-2">{r.content}</p>
                  {p && (
                    <Link
                      to={`/shop/${merchantCode}/product/${p.id}`}
                      className="text-xs text-ink-400 hover:text-brand-600"
                    >
                      商品:{p.name}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <Pagination
          page={cur}
          pages={pages}
          total={total}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />
      </div>
    </div>
  );
}
