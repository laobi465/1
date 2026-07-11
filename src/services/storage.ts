/** localStorage 封装,带命名空间与 JSON 序列化 */

const NS = "cardhub:";

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(NS + key);
      if (raw == null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(NS + key, JSON.stringify(value));
    } catch {
      /* quota */
    }
  },
  remove(key: string): void {
    localStorage.removeItem(NS + key);
  },
  clearAll(): void {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(NS))
      .forEach((k) => localStorage.removeItem(k));
  },
  has(key: string): boolean {
    return localStorage.getItem(NS + key) != null;
  },
};

export const KEYS = {
  users: "users",
  merchants: "merchants",
  products: "products",
  presales: "presales",
  cards: "cards",
  orders: "orders",
  wallets: "wallets",
  withdraws: "withdraws",
  incomes: "incomes",
  reviews: "reviews",
  favorites: "favorites",
  messages: "messages",
  admins: "admins",
  opLogs: "op_logs",
  loginLogs: "login_logs",
  paymentLogs: "payment_logs",
  notices: "notices",
  docs: "docs",
  banners: "banners",
  links: "links",
  coupons: "coupons",
  riskRules: "risk_rules",
  blacklist: "blacklist",
  yipay: "yipay_config",
  platform: "platform_config",
  session: "session",
  seeded: "seeded_v1",
  versionBaseline: "version_baseline_sha",
} as const;
