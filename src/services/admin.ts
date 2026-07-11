import type { Admin, OperationLog, DashboardStats, PlatformConfig, User, RiskRule, BlacklistItem, Coupon } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay } from "../lib/utils";
import { seed } from "./seed";
import { merchantService } from "./merchant";
import { productService } from "./product";
import { orderService } from "./order";
import { financeService } from "./finance";

class AdminService {
  private ensure() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  listAdmins(): Admin[] {
    this.ensure();
    return storage.get<Admin[]>(KEYS.admins, []);
  }

  login(account: string, password: string): Admin | null {
    const admin = this.listAdmins().find((a) => a.account === account && a.password === password);
    if (!admin) return null;
    const updated = { ...admin, lastLoginAt: Date.now() };
    storage.set(KEYS.admins, this.listAdmins().map((a) => (a.id === admin.id ? updated : a)));
    storage.set(KEYS.session, { userId: admin.id, token: btoa(admin.id + ":" + Date.now()), role: admin.role });
    return updated;
  }

  current(): Admin | null {
    const session = storage.get<{ userId: string; role: string } | null>(KEYS.session, null);
    if (!session) return null;
    return this.listAdmins().find((a) => a.id === session.userId) || null;
  }

  // ===== 平台配置 =====
  config(): PlatformConfig {
    this.ensure();
    return storage.get<PlatformConfig>(KEYS.platform, {} as PlatformConfig);
  }

  updateConfig(patch: Partial<PlatformConfig>): PlatformConfig {
    const next = { ...this.config(), ...patch };
    storage.set(KEYS.platform, next);
    return next;
  }

  // ===== 操作日志 =====
  opLogs(): OperationLog[] {
    return storage.get<OperationLog[]>(KEYS.opLogs, []);
  }

  log(action: string, target: string, detail: string): void {
    const logs = storage.get<OperationLog[]>(KEYS.opLogs, []);
    const admin = this.current();
    logs.unshift({
      id: uid("op_"),
      adminId: admin?.id || "system",
      adminName: admin?.name || "系统",
      action,
      target,
      detail,
      ip: "127.0.0.1",
      createdAt: Date.now(),
    });
    storage.set(KEYS.opLogs, logs.slice(0, 1000));
  }

  loginLogs() {
    return storage.get<import("../types").LoginLog[]>(KEYS.loginLogs, []);
  }

  // ===== 用户管理 =====
  listUsers(): User[] {
    this.ensure();
    return storage.get<User[]>(KEYS.users, []);
  }

  updateUser(id: string, patch: Partial<User>): void {
    const users = this.listUsers().map((u) => (u.id === id ? { ...u, ...patch } : u));
    storage.set(KEYS.users, users);
  }

  banUser(id: string, banned: boolean): void {
    this.updateUser(id, { status: banned ? "banned" : "active" });
    this.log(banned ? "封禁用户" : "解封用户", id, "");
  }

  adjustBalance(id: string, delta: number, remark: string): void {
    const u = this.listUsers().find((x) => x.id === id);
    if (!u) return;
    this.updateUser(id, { balance: +(u.balance + delta).toFixed(2) });
    this.log("调整余额", id, `调整 ${delta} 元,备注:${remark}`);
  }

  verifyUser(id: string, pass: boolean): void {
    this.updateUser(id, { verified: pass });
    this.log(pass ? "通过实名" : "驳回实名", id, "");
  }

  // ===== 仪表盘 =====
  dashboard(): DashboardStats {
    this.ensure();
    const merchants = merchantService.all();
    const orders = orderService.all();
    const users = this.listUsers();
    const products = productService.all();
    const withdraws = storage.get<import("../types").WithdrawRecord[]>(KEYS.withdraws, []);
    const today = new Date().setHours(0, 0, 0, 0);

    const paidOrders = orders.filter((o) => ["paid", "shipped", "closed"].includes(o.status));
    const todayOrders = orders.filter((o) => o.createdAt >= today);

    // 7 日趋势
    const amountTrend: { date: string; value: number }[] = [];
    const orderTrend: { date: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today - i * 86400000);
      const start = d.getTime();
      const end = start + 86400000;
      const dayOrders = orders.filter((o) => o.createdAt >= start && o.createdAt < end && ["paid", "shipped", "closed"].includes(o.status));
      amountTrend.push({
        date: `${d.getMonth() + 1}/${d.getDate()}`,
        value: +dayOrders.reduce((s, o) => s + o.amount, 0).toFixed(2),
      });
      orderTrend.push({ date: `${d.getMonth() + 1}/${d.getDate()}`, value: dayOrders.length });
    }

    return {
      totalAmount: +paidOrders.reduce((s, o) => s + o.amount, 0).toFixed(2),
      totalOrders: paidOrders.length,
      totalUsers: users.filter((u) => u.role === "user").length,
      totalMerchants: merchants.filter((m) => m.status === "approved").length,
      totalProducts: products.filter((p) => p.status === "on_sale").length,
      todayAmount: +todayOrders.filter((o) => ["paid", "shipped", "closed"].includes(o.status)).reduce((s, o) => s + o.amount, 0).toFixed(2),
      todayOrders: todayOrders.length,
      todayUsers: users.filter((u) => u.createdAt >= today).length,
      pendingMerchants: merchants.filter((m) => m.status === "pending").length,
      pendingWithdraws: withdraws.filter((w) => w.status === "manual_pending").length,
      pendingProducts: products.filter((p) => p.status === "pending").length,
      platformFee: +paidOrders.reduce((s, o) => s + o.fee, 0).toFixed(2),
      amountTrend,
      orderTrend,
    };
  }

  // ===== 风控 =====
  riskRules(): RiskRule[] {
    return storage.get<RiskRule[]>(KEYS.riskRules, []);
  }

  saveRiskRule(rule: Partial<RiskRule> & { id?: string }): RiskRule {
    const rules = this.riskRules();
    if (rule.id) {
      const updated = rules.map((r) => (r.id === rule.id ? { ...r, ...rule } : r));
      storage.set(KEYS.riskRules, updated);
      return updated.find((r) => r.id === rule.id)!;
    }
    const full: RiskRule = {
      id: uid("rr_"),
      name: rule.name || "新规则",
      type: rule.type || "ip_freq",
      threshold: rule.threshold || "",
      action: rule.action || "warn",
      enabled: rule.enabled ?? true,
    };
    storage.set(KEYS.riskRules, [...rules, full]);
    return full;
  }

  removeRiskRule(id: string): void {
    storage.set(KEYS.riskRules, this.riskRules().filter((r) => r.id !== id));
  }

  blacklist(): BlacklistItem[] {
    return storage.get<BlacklistItem[]>(KEYS.blacklist, []);
  }

  addBlacklist(item: Omit<BlacklistItem, "id" | "createdAt">): BlacklistItem {
    const list = this.blacklist();
    const full: BlacklistItem = { ...item, id: uid("bl_"), createdAt: Date.now() };
    storage.set(KEYS.blacklist, [full, ...list]);
    return full;
  }

  removeBlacklist(id: string): void {
    storage.set(KEYS.blacklist, this.blacklist().filter((b) => b.id !== id));
  }

  // ===== 营销 =====
  coupons(): Coupon[] {
    return storage.get<Coupon[]>(KEYS.coupons, []);
  }

  saveCoupon(c: Partial<Coupon> & { id?: string }): Coupon {
    const list = this.coupons();
    if (c.id) {
      const updated = list.map((x) => (x.id === c.id ? { ...x, ...c } : x));
      storage.set(KEYS.coupons, updated);
      return updated.find((x) => x.id === c.id)!;
    }
    const full: Coupon = {
      id: uid("cp_"),
      name: c.name || "新优惠券",
      type: c.type || "amount",
      value: c.value || 5,
      minSpend: c.minSpend || 0,
      total: c.total || 100,
      used: 0,
      startAt: c.startAt || Date.now(),
      endAt: c.endAt || Date.now() + 30 * 86400000,
      status: "active",
    };
    storage.set(KEYS.coupons, [full, ...list]);
    return full;
  }

  removeCoupon(id: string): void {
    storage.set(KEYS.coupons, this.coupons().filter((c) => c.id !== id));
  }

  async resetData(): Promise<void> {
    storage.clearAll();
    seed(true);
    return delay(undefined);
  }
}

export const adminService = new AdminService();
