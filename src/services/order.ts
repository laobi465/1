import type { Order, OrderStatus, OrderItem, PayChannel } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay, paginate, genOrderNo, type Paged } from "../lib/utils";
import { seed } from "./seed";
import { cardService } from "./card";
import { productService } from "./product";
import { merchantService } from "./merchant";
import { financeService } from "./finance";

export interface CreateOrderPayload {
  merchantId: string;
  items: OrderItem[];
  contact: string;
  userId?: string;
  ip?: string;
  presale?: boolean;
}

export interface OrderFilter {
  keyword?: string;
  merchantId?: string;
  userId?: string;
  status?: OrderStatus | "all";
  startAt?: number;
  endAt?: number;
  page?: number;
  pageSize?: number;
}

class OrderService {
  private ensure() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  list(filter: OrderFilter = {}): Paged<Order> {
    this.ensure();
    let rows = storage.get<Order[]>(KEYS.orders, []);
    if (filter.keyword) {
      const kw = filter.keyword.toLowerCase();
      rows = rows.filter((o) => o.orderNo.toLowerCase().includes(kw) || o.contact.toLowerCase().includes(kw));
    }
    if (filter.merchantId) rows = rows.filter((o) => o.merchantId === filter.merchantId);
    if (filter.userId) rows = rows.filter((o) => o.userId === filter.userId);
    if (filter.status && filter.status !== "all") rows = rows.filter((o) => o.status === filter.status);
    if (filter.startAt) rows = rows.filter((o) => o.createdAt >= filter.startAt!);
    if (filter.endAt) rows = rows.filter((o) => o.createdAt <= filter.endAt!);
    rows.sort((a, b) => b.createdAt - a.createdAt);
    return paginate(rows, filter.page || 1, filter.pageSize || 10);
  }

  all(): Order[] {
    this.ensure();
    return storage.get<Order[]>(KEYS.orders, []);
  }

  get(id: string): Order | null {
    return this.all().find((o) => o.id === id) || null;
  }

  getByOrderNo(orderNo: string): Order | null {
    return this.all().find((o) => o.orderNo === orderNo) || null;
  }

  /** 订单查询(订单号 + 联系方式双重校验) */
  query(orderNo: string, contact: string): Order | null {
    const o = this.getByOrderNo(orderNo);
    if (!o) return null;
    if (o.contact !== contact) return null;
    return o;
  }

  async create(payload: CreateOrderPayload): Promise<Order> {
    this.ensure();
    const merchant = merchantService.getById(payload.merchantId);
    if (!merchant) throw new Error("商户不存在");
    const amount = +payload.items.reduce((s, it) => s + it.price * it.qty, 0).toFixed(2);
    const fee = +(amount * merchant.rate).toFixed(2);
    const order: Order = {
      id: uid("ord_"),
      orderNo: genOrderNo(),
      userId: payload.userId,
      merchantId: payload.merchantId,
      items: payload.items,
      amount,
      fee,
      contact: payload.contact,
      status: payload.presale ? "presale_pending" : "pending",
      payChannel: "yipay",
      ip: payload.ip || "127.0.0.1",
      createdAt: Date.now(),
    };
    storage.set(KEYS.orders, [order, ...this.all()]);
    return delay(order);
  }

  /** 支付回调成功处理:分配卡密、记录收入 */
  async payCallback(orderId: string): Promise<Order> {
    const orders = this.all();
    const order = orders.find((o) => o.id === orderId);
    if (!order) throw new Error("订单不存在");
    if (order.status === "paid" || order.status === "shipped") return delay(order);

    const now = Date.now();
    order.payAt = now;

    // 预售订单:支付后等待开售
    if (order.status === "presale_pending") {
      order.status = "presale_pending";
      storage.set(KEYS.orders, orders);
      return delay(order);
    }

    // 现货自动发卡
    const allocatedCards = [];
    for (const it of order.items) {
      const cards = await cardService.allocate(order.id, it.productId, it.qty);
      allocatedCards.push(...cards);
      productService.consume(it.productId, it.qty);
    }
    order.cards = allocatedCards;
    order.status = "shipped";
    order.shipAt = now;
    storage.set(KEYS.orders, orders);

    // 商户收入入账 + 商户销量统计
    financeService.recordIncome(order);
    const merchant = merchantService.getById(order.merchantId);
    if (merchant) {
      const qty = order.items.reduce((s, it) => s + it.qty, 0);
      await merchantService.update(merchant.id, {
        totalSales: merchant.totalSales + qty,
        totalAmount: +(merchant.totalAmount + order.amount).toFixed(2),
      });
    }
    return delay(order);
  }

  async updateStatus(id: string, status: OrderStatus, extra?: Partial<Order>): Promise<Order> {
    const orders = this.all().map((o) => (o.id === id ? { ...o, ...extra, status } : o));
    storage.set(KEYS.orders, orders);
    const updated = orders.find((o) => o.id === id)!;
    return delay(updated);
  }

  async refund(id: string, reason: string): Promise<void> {
    const order = this.get(id);
    if (!order) return;
    await this.updateStatus(id, "refunded", { refundReason: reason });
    // 退回库存
    order.items.forEach((it) => {
      const p = productService.get(it.productId);
      if (p) productService.update(it.productId, { stock: p.stock + it.qty, sold: Math.max(0, p.sold - it.qty) });
    });
    financeService.recordRefund(order);
    return delay(undefined);
  }

  async mark(id: string, mark: string): Promise<void> {
    await this.updateStatus(id, this.get(id)?.status || "pending", { mark });
  }

  stats(merchantId?: string) {
    const orders = this.all().filter((o) => !merchantId || o.merchantId === merchantId);
    const paid = orders.filter((o) => ["paid", "shipped", "closed"].includes(o.status));
    const today = new Date().setHours(0, 0, 0, 0);
    const todayOrders = orders.filter((o) => o.createdAt >= today);
    return {
      total: orders.length,
      paid: paid.length,
      totalAmount: +paid.reduce((s, o) => s + o.amount, 0).toFixed(2),
      todayOrders: todayOrders.length,
      todayAmount: +todayOrders.filter((o) => ["paid", "shipped", "closed"].includes(o.status)).reduce((s, o) => s + o.amount, 0).toFixed(2),
      refunded: orders.filter((o) => o.status === "refunded").length,
    };
  }
}

export const orderService = new OrderService();
