import type { Product, ProductStatus, ProductReview, Category } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay, paginate, type Paged } from "../lib/utils";
import { seed } from "./seed";

export interface ProductFilter {
  keyword?: string;
  merchantId?: string;
  status?: ProductStatus | "all";
  categoryId?: string;
  presale?: boolean;
  page?: number;
  pageSize?: number;
}

class ProductService {
  private ensure() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  list(filter: ProductFilter = {}): Paged<Product> {
    this.ensure();
    let rows = storage.get<Product[]>(KEYS.products, []);
    if (filter.keyword) {
      const kw = filter.keyword.toLowerCase();
      rows = rows.filter((p) => p.name.toLowerCase().includes(kw));
    }
    if (filter.merchantId) rows = rows.filter((p) => p.merchantId === filter.merchantId);
    if (filter.status && filter.status !== "all") rows = rows.filter((p) => p.status === filter.status);
    if (filter.categoryId) rows = rows.filter((p) => p.categoryId === filter.categoryId);
    if (filter.presale !== undefined) rows = rows.filter((p) => p.isPresale === filter.presale);
    rows.sort((a, b) => a.sort - b.sort || b.createdAt - a.createdAt);
    return paginate(rows, filter.page || 1, filter.pageSize || 12);
  }

  all(): Product[] {
    this.ensure();
    return storage.get<Product[]>(KEYS.products, []);
  }

  byMerchant(merchantId: string): Product[] {
    return this.all().filter((p) => p.merchantId === merchantId);
  }

  onSaleByMerchant(merchantId: string): Product[] {
    return this.byMerchant(merchantId).filter((p) => p.status === "on_sale");
  }

  get(id: string): Product | null {
    return this.all().find((p) => p.id === id) || null;
  }

  async create(payload: Omit<Product, "id" | "createdAt" | "sold" | "status"> & { status?: ProductStatus }): Promise<Product> {
    const products = this.all();
    const p: Product = {
      ...payload,
      id: uid("p_"),
      sold: 0,
      status: payload.status || "pending",
      createdAt: Date.now(),
    };
    storage.set(KEYS.products, [p, ...products]);
    return delay(p);
  }

  async update(id: string, patch: Partial<Product>): Promise<Product> {
    const products = this.all().map((p) => (p.id === id ? { ...p, ...patch } : p));
    storage.set(KEYS.products, products);
    const updated = products.find((p) => p.id === id)!;
    return delay(updated);
  }

  async toggleShelf(id: string): Promise<void> {
    const p = this.get(id);
    if (!p) return;
    const next: ProductStatus = p.status === "on_sale" ? "off_shelf" : "on_sale";
    await this.update(id, { status: next });
  }

  async remove(id: string): Promise<void> {
    const products = this.all().filter((p) => p.id !== id);
    storage.set(KEYS.products, products);
    return delay(undefined);
  }

  async audit(id: string, pass: boolean, reason?: string): Promise<void> {
    await this.update(id, { status: pass ? "on_sale" : "rejected", auditReason: reason });
  }

  /** 扣减库存、增加销量 */
  consume(id: string, qty: number): void {
    const products = this.all().map((p) =>
      p.id === id ? { ...p, stock: Math.max(0, p.stock - qty), sold: p.sold + qty } : p
    );
    storage.set(KEYS.products, products);
  }

  // ===== 分类 =====
  categories(merchantId: string): Category[] {
    const m = storage.get<import("../types").Merchant[]>(KEYS.merchants, []).find((x) => x.id === merchantId);
    return m?.categories || [];
  }

  // ===== 评价 =====
  reviews(productId?: string): ProductReview[] {
    const all = storage.get<ProductReview[]>(KEYS.reviews, []);
    return productId ? all.filter((r) => r.productId === productId) : all;
  }

  reviewsByMerchant(merchantId: string): ProductReview[] {
    return storage.get<ProductReview[]>(KEYS.reviews, []).filter((r) => r.merchantId === merchantId);
  }

  async addReview(review: Omit<ProductReview, "id" | "createdAt">): Promise<ProductReview> {
    const reviews = storage.get<ProductReview[]>(KEYS.reviews, []);
    const full: ProductReview = { ...review, id: uid("rev_"), createdAt: Date.now() };
    reviews.unshift(full);
    storage.set(KEYS.reviews, reviews);
    return delay(full);
  }
}

export const productService = new ProductService();
