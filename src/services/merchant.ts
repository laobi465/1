import type { Merchant, MerchantRank, OnboardingPayload, Category, MerchantStatus } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay, paginate, type Paged } from "../lib/utils";
import { seed } from "./seed";

export interface MerchantFilter {
  keyword?: string;
  status?: MerchantStatus | "all";
  level?: number | "all";
  page?: number;
  pageSize?: number;
}

class MerchantService {
  private ensure() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  list(filter: MerchantFilter = {}): Paged<Merchant> {
    this.ensure();
    let rows = storage.get<Merchant[]>(KEYS.merchants, []);
    if (filter.keyword) {
      const kw = filter.keyword.toLowerCase();
      rows = rows.filter((m) => m.name.toLowerCase().includes(kw) || m.code.toLowerCase().includes(kw));
    }
    if (filter.status && filter.status !== "all") rows = rows.filter((m) => m.status === filter.status);
    if (filter.level && filter.level !== "all") rows = rows.filter((m) => m.level === filter.level);
    rows.sort((a, b) => b.totalAmount - a.totalAmount);
    return paginate(rows, filter.page || 1, filter.pageSize || 10);
  }

  all(): Merchant[] {
    this.ensure();
    return storage.get<Merchant[]>(KEYS.merchants, []);
  }

  getByCode(code: string): Merchant | null {
    return this.all().find((m) => m.code === code) || null;
  }

  getById(id: string): Merchant | null {
    return this.all().find((m) => m.id === id) || null;
  }

  byUserId(userId: string): Merchant | null {
    return this.all().find((m) => m.userId === userId) || null;
  }

  async applyOnboarding(payload: OnboardingPayload): Promise<Merchant> {
    this.ensure();
    const merchants = this.all();
    if (merchants.some((m) => m.code === payload.code)) throw new Error("该店铺路径码已被占用");
    const m: Merchant = {
      id: uid("m_"),
      userId: payload.userId,
      code: payload.code,
      name: payload.name,
      logo: "",
      intro: payload.intro,
      notice: "欢迎光临本店,所有商品自动发货。",
      categories: [
        { id: uid("cat_"), name: "全部", sort: 0 },
        { id: uid("cat_"), name: "热销", sort: 1 },
      ],
      type: payload.type,
      status: "pending",
      level: 1,
      rate: 0.03,
      deposit: 1000,
      depositPaid: false,
      creditScore: 80,
      totalSales: 0,
      totalAmount: 0,
      rating: 5,
      ratingCount: 0,
      themeColor: "#1E5AA8",
      banner: "",
      contact: payload.contact,
      createdAt: Date.now(),
    };
    storage.set(KEYS.merchants, [...merchants, m]);
    return delay(m);
  }

  async audit(id: string, pass: boolean, reason?: string): Promise<void> {
    const merchants = this.all().map((m) =>
      m.id === id
        ? { ...m, status: (pass ? "approved" : "rejected") as MerchantStatus, auditReason: reason }
        : m
    );
    storage.set(KEYS.merchants, merchants);
    return delay(undefined);
  }

  async update(id: string, patch: Partial<Merchant>): Promise<Merchant> {
    const merchants = this.all().map((m) => (m.id === id ? { ...m, ...patch } : m));
    storage.set(KEYS.merchants, merchants);
    const updated = merchants.find((m) => m.id === id)!;
    return delay(updated);
  }

  async setCategories(id: string, categories: Category[]): Promise<void> {
    await this.update(id, { categories });
  }

  /** 售出排名(按周/月) */
  rankings(period: "week" | "month" = "month"): MerchantRank[] {
    const merchants = this.all().filter((m) => m.status === "approved");
    const now = Date.now();
    const span = period === "week" ? 7 * 86400000 : 30 * 86400000;
    // 模拟:按总量乘以系数
    const list = merchants
      .map((m) => {
        const factor = Math.min(1, span / (90 * 86400000)) + 0.2;
        return {
          merchant: m,
          sales: Math.round(m.totalSales * factor),
          amount: Math.round(m.totalAmount * factor),
          rating: m.rating,
          rank: 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
    list.forEach((it, i) => (it.rank = i + 1));
    return list;
  }

  featured(limit = 6): Merchant[] {
    return this.all()
      .filter((m) => m.status === "approved")
      .sort((a, b) => b.rating - a.rating || b.totalSales - a.totalSales)
      .slice(0, limit);
  }
}

export const merchantService = new MerchantService();
