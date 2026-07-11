import type { Wallet, WithdrawRecord, IncomeRecord, WithdrawChannel, WithdrawStatus } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay, paginate, type Paged } from "../lib/utils";
import { seed } from "./seed";
import type { Order } from "../types";

class FinanceService {
  private ensure() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  wallet(merchantId: string): Wallet {
    this.ensure();
    const wallets = storage.get<Wallet[]>(KEYS.wallets, []);
    return wallets.find((w) => w.merchantId === merchantId) || { merchantId, available: 0, frozen: 0, pending: 0, total: 0 };
  }

  private saveWallet(wallet: Wallet): void {
    const wallets = storage.get<Wallet[]>(KEYS.wallets, []);
    const idx = wallets.findIndex((w) => w.merchantId === wallet.merchantId);
    if (idx >= 0) wallets[idx] = wallet;
    else wallets.push(wallet);
    storage.set(KEYS.wallets, wallets);
  }

  /** 订单支付成功,商户收入入账(扣手续费) */
  recordIncome(order: Order): void {
    const wallet = this.wallet(order.merchantId);
    const net = +(order.amount - order.fee).toFixed(2);
    const updated: Wallet = {
      ...wallet,
      available: +(wallet.available + net).toFixed(2),
      total: +(wallet.total + net).toFixed(2),
    };
    this.saveWallet(updated);

    const incomes = storage.get<IncomeRecord[]>(KEYS.incomes, []);
    incomes.unshift({
      id: uid("inc_"),
      merchantId: order.merchantId,
      orderId: order.id,
      amount: net,
      fee: order.fee,
      type: "sale",
      createdAt: Date.now(),
    });
    storage.set(KEYS.incomes, incomes);
  }

  /** 退款:扣减商户余额 */
  recordRefund(order: Order): void {
    const wallet = this.wallet(order.merchantId);
    const net = +(order.amount - order.fee).toFixed(2);
    const updated: Wallet = {
      ...wallet,
      available: +(wallet.available - net).toFixed(2),
    };
    this.saveWallet(updated);
    const incomes = storage.get<IncomeRecord[]>(KEYS.incomes, []);
    incomes.unshift({
      id: uid("inc_"),
      merchantId: order.merchantId,
      orderId: order.id,
      amount: -net,
      fee: 0,
      type: "refund",
      createdAt: Date.now(),
    });
    storage.set(KEYS.incomes, incomes);
  }

  incomeList(merchantId?: string, page = 1, pageSize = 10): Paged<IncomeRecord> {
    this.ensure();
    let rows = storage.get<IncomeRecord[]>(KEYS.incomes, []);
    if (merchantId) rows = rows.filter((r) => r.merchantId === merchantId);
    rows.sort((a, b) => b.createdAt - a.createdAt);
    return paginate(rows, page, pageSize);
  }

  withdrawList(merchantId?: string, status?: WithdrawStatus | "all", page = 1, pageSize = 10): Paged<WithdrawRecord> {
    this.ensure();
    let rows = storage.get<WithdrawRecord[]>(KEYS.withdraws, []);
    if (merchantId) rows = rows.filter((w) => w.merchantId === merchantId);
    if (status && status !== "all") rows = rows.filter((w) => w.status === status);
    rows.sort((a, b) => b.createdAt - a.createdAt);
    return paginate(rows, page, pageSize);
  }

  /** 发起提现:自动判断走自动还是人工 */
  async requestWithdraw(merchantId: string, amount: number, channel: WithdrawChannel, account: string): Promise<WithdrawRecord> {
    this.ensure();
    const wallet = this.wallet(merchantId);
    if (amount > wallet.available) throw new Error("可提现余额不足");
    const platform = storage.get<import("../types").PlatformConfig>(KEYS.platform, {} as import("../types").PlatformConfig);
    const autoLimit = platform.autoWithdrawLimit || 500;
    const isAuto = amount <= autoLimit;

    // 扣减可用余额,转入冻结
    this.saveWallet({ ...wallet, available: +(wallet.available - amount).toFixed(2), frozen: +(wallet.frozen + amount).toFixed(2) });

    const record: WithdrawRecord = {
      id: uid("wd_"),
      merchantId,
      amount,
      channel,
      account,
      status: isAuto ? "auto_pending" : "manual_pending",
      autoThreshold: autoLimit,
      createdAt: Date.now(),
    };
    const list = storage.get<WithdrawRecord[]>(KEYS.withdraws, []);
    storage.set(KEYS.withdraws, [record, ...list]);

    // 自动提现:直接打款
    if (isAuto) {
      await this.completeWithdraw(record.id, "AUTO-" + uid());
    }
    return delay(record);
  }

  /** 完成提现(打款) */
  async completeWithdraw(id: string, voucher: string): Promise<void> {
    const list = storage.get<WithdrawRecord[]>(KEYS.withdraws, []);
    const rec = list.find((w) => w.id === id);
    if (!rec) return;
    rec.status = "paid";
    rec.voucher = voucher;
    rec.paidAt = Date.now();
    storage.set(KEYS.withdraws, list);

    // 扣减冻结余额,记录流水
    const wallet = this.wallet(rec.merchantId);
    this.saveWallet({ ...wallet, frozen: +(wallet.frozen - rec.amount).toFixed(2) });
    const incomes = storage.get<IncomeRecord[]>(KEYS.incomes, []);
    incomes.unshift({
      id: uid("inc_"),
      merchantId: rec.merchantId,
      orderId: rec.id,
      amount: -rec.amount,
      fee: 0,
      type: "withdraw",
      createdAt: Date.now(),
    });
    storage.set(KEYS.incomes, incomes);
    return delay(undefined);
  }

  /** 驳回提现:退回可用余额 */
  async rejectWithdraw(id: string, reason: string): Promise<void> {
    const list = storage.get<WithdrawRecord[]>(KEYS.withdraws, []);
    const rec = list.find((w) => w.id === id);
    if (!rec) return;
    rec.status = "rejected";
    rec.reason = reason;
    storage.set(KEYS.withdraws, list);
    const wallet = this.wallet(rec.merchantId);
    this.saveWallet({
      ...wallet,
      available: +(wallet.available + rec.amount).toFixed(2),
      frozen: +(wallet.frozen - rec.amount).toFixed(2),
    });
    return delay(undefined);
  }

  async batchWithdraw(ids: string[]): Promise<void> {
    for (const id of ids) {
      await this.completeWithdraw(id, "BATCH-" + uid());
    }
    return delay(undefined);
  }

  /** 待审核提现数 */
  pendingCount(): number {
    return storage.get<WithdrawRecord[]>(KEYS.withdraws, []).filter((w) => w.status === "manual_pending").length;
  }
}

export const financeService = new FinanceService();
