import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Package, Trash2 } from "lucide-react";
import { storage } from "../../services/storage";
import { productService } from "../../services/product";
import { merchantService } from "../../services/merchant";
import { money, compact } from "../../lib/format";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";

const FAV_KEY = "favs";

export function UserFavorites() {
  const toast = useToast();
  const [favIds, setFavIds] = useState<string[]>(() => storage.get<string[]>(FAV_KEY, []));

  const products = favIds
    .map((id) => productService.get(id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  const remove = (id: string) => {
    const next = favIds.filter((x) => x !== id);
    storage.set(FAV_KEY, next);
    setFavIds(next);
    toast.success("已取消收藏");
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-xl font-semibold text-ink-900">我的收藏</h1>
        <p className="text-xs text-ink-500 mt-1">共 {favIds.length} 件收藏商品</p>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<Heart size={40} strokeWidth={1.2} />}
          title="暂无收藏"
          hint="浏览商品时点击收藏,方便日后购买"
          action={<Link to="/categories" className="btn-primary btn-sm">去逛逛</Link>}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => {
            const m = merchantService.getById(p.merchantId);
            return (
              <div key={p.id} className="card card-hover overflow-hidden flex flex-col">
                <Link
                  to={`/shop/${m?.code}/product/${p.id}`}
                  className="aspect-[4/3] bg-gradient-to-br from-brand-50 to-ink-100 flex items-center justify-center"
                >
                  <Package size={34} className="text-brand-300" />
                </Link>
                <div className="p-3 flex flex-col flex-1">
                  <div className="text-xs text-ink-400 mb-1 truncate">{m?.name}</div>
                  <h3 className="text-sm font-medium text-ink-800 line-clamp-2 mb-2">{p.name}</h3>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-brand-600 font-bold">{money(p.price)}</span>
                    <span className="text-xs text-ink-400">售 {compact(p.sold)}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-auto">
                    <Link
                      to={`/shop/${m?.code}/product/${p.id}`}
                      className="btn btn-primary btn-sm flex-1"
                    >
                      购买
                    </Link>
                    <button
                      className="btn-ghost btn-sm border border-ink-200 rounded"
                      onClick={() => remove(p.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
