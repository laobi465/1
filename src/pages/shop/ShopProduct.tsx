import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Package, Star, Minus, Plus, Truck, Hand, ChevronRight, ArrowLeft } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { productService } from "../../services/product";
import { orderService } from "../../services/order";
import { money, compact, fromNow } from "../../lib/format";
import { Badge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { useToast } from "../../components/ui/Toast";
import { useAuthStore } from "../../store/authStore";

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-current text-gold-400" : "text-ink-300"} />
      ))}
    </span>
  );
}

export function ShopProduct() {
  const { merchantCode = "", productId = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const [qty, setQty] = useState(1);
  const [contact, setContact] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const merchant = merchantService.getByCode(merchantCode);
  const product = productService.get(productId);

  if (!merchant) {
    return (
      <EmptyState
        title="店铺不存在"
        hint="该店铺路径码无效"
        action={<Link to="/" className="btn-primary">返回首页</Link>}
      />
    );
  }
  if (!product) {
    return (
      <EmptyState
        title="商品不存在"
        hint="该商品已下架或链接失效"
        action={<Link to={`/shop/${merchantCode}`} className="btn-primary">返回店铺</Link>}
      />
    );
  }

  const reviews = productService.reviews(product.id);
  const related = productService
    .onSaleByMerchant(merchant.id)
    .filter((p) => p.id !== product.id)
    .slice(0, 4);
  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : merchant.rating;

  const onBuy = async () => {
    if (!contact.trim()) {
      toast.error("请填写联系方式(邮箱或手机)");
      return;
    }
    if (product.limit && qty > product.limit) {
      toast.error(`单笔限购 ${product.limit} 件`);
      return;
    }
    if (qty > product.stock) {
      toast.error("库存不足");
      return;
    }
    setSubmitting(true);
    try {
      const order = await orderService.create({
        merchantId: merchant.id,
        items: [{ productId: product.id, name: product.name, price: product.price, qty }],
        contact,
        userId: user?.id,
      });
      toast.success("订单已创建,即将跳转支付");
      navigate(`/pay/${order.id}`);
    } catch {
      toast.error("下单失败,请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-canvas min-h-screen">
      <div className="container max-w-7xl py-5">
        {/* Breadcrumb */}
        <div className="text-xs text-ink-400 mb-4 flex items-center gap-1">
          <Link to={`/shop/${merchantCode}`} className="link inline-flex items-center gap-1">
            <ArrowLeft size={12} /> {merchant.name}
          </Link>
          <ChevronRight size={12} />
          <span className="text-ink-600">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Image */}
          <div className="card overflow-hidden">
            <div className="aspect-square bg-gradient-to-br from-brand-50 to-ink-100 flex items-center justify-center">
              <Package size={80} className="text-brand-300" />
            </div>
          </div>

          {/* Detail */}
          <div className="card p-6">
            <h1 className="font-serif text-xl font-bold text-ink-900 mb-3">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <Stars value={avgRating} />
              <span className="text-xs text-ink-400">{reviews.length} 条评价</span>
              <Badge tone={product.delivery === "auto" ? "info" : "neutral"}>
                {product.delivery === "auto" ? (
                  <><Truck size={12} /> 自动发卡</>
                ) : (
                  <><Hand size={12} /> 手动发货</>
                )}
              </Badge>
            </div>

            <div className="bg-brand-50/60 rounded-md p-4 mb-4">
              <div className="flex items-end gap-3">
                <span className="font-mono text-3xl text-brand-600 font-bold tabular">{money(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-sm text-ink-400 line-through mb-1">{money(product.originalPrice)}</span>
                )}
              </div>
              <div className="flex items-center gap-4 mt-2 text-xs text-ink-500 flex-wrap">
                <span>库存 <span className="font-mono text-ink-700">{product.stock}</span></span>
                <span>已售 <span className="font-mono text-ink-700">{compact(product.sold)}</span></span>
                {product.limit > 0 && (
                  <span>单笔限购 <span className="font-mono text-ink-700">{product.limit}</span> 件</span>
                )}
              </div>
            </div>

            <p className="text-sm text-ink-600 leading-relaxed mb-5">{product.description}</p>

            {/* Purchase form */}
            <div className="space-y-4">
              <div>
                <label className="label">购买数量</label>
                <div className="flex items-center gap-2">
                  <button
                    className="btn-ghost btn-sm border border-ink-200 rounded"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                  >
                    <Minus size={14} />
                  </button>
                  <input className="input w-20 text-center font-mono" value={qty} readOnly />
                  <button
                    className="btn-ghost btn-sm border border-ink-200 rounded"
                    onClick={() => setQty((q) => q + 1)}
                  >
                    <Plus size={14} />
                  </button>
                  <span className="text-xs text-ink-400 ml-2">
                    合计 <span className="font-mono text-brand-600 font-medium">{money(product.price * qty)}</span>
                  </span>
                </div>
              </div>
              <div>
                <label className="label">联系方式 <span className="text-danger">*</span></label>
                <input
                  className="input"
                  placeholder="邮箱或手机号,用于接收卡密与订单查询"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
              <button className="btn-primary btn-lg w-full" onClick={onBuy} disabled={submitting}>
                {submitting ? "提交中..." : "立即购买"}
              </button>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="card p-6 mt-6">
          <h2 className="section-title mb-4">商品评价 ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <EmptyState title="暂无评价" hint="购买后可对商品进行评价" />
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="border-b border-ink-100 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-ink-800">{r.nickname}</span>
                      <Stars value={r.rating} />
                    </div>
                    <span className="text-xs text-ink-400">{fromNow(r.createdAt)}</span>
                  </div>
                  <p className="text-sm text-ink-600">{r.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-6">
            <h2 className="section-title mb-4">店铺其他商品</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => (
                <Link
                  key={p.id}
                  to={`/shop/${merchantCode}/product/${p.id}`}
                  className="card card-hover overflow-hidden"
                >
                  <div className="aspect-[4/3] bg-gradient-to-br from-brand-50 to-ink-100 flex items-center justify-center">
                    <Package size={30} className="text-brand-300" />
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm text-ink-800 line-clamp-1 mb-1">{p.name}</h3>
                    <span className="font-mono text-brand-600 font-bold">{money(p.price)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
