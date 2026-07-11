import type { CardSecret } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay } from "../lib/utils";
import { seed } from "./seed";

class CardService {
  private ensure() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  list(productId?: string, status?: CardSecret["status"]): CardSecret[] {
    this.ensure();
    let rows = storage.get<CardSecret[]>(KEYS.cards, []);
    if (productId) rows = rows.filter((c) => c.productId === productId);
    if (status) rows = rows.filter((c) => c.status === status);
    return rows;
  }

  stockCount(productId: string): number {
    return this.list(productId, "unsold").length;
  }

  /** 批量导入卡密 */
  async importCards(productId: string, raw: string[]): Promise<{ imported: number; duplicated: number }> {
    this.ensure();
    const existing = new Set(this.list(productId).map((c) => c.content));
    const cards = storage.get<CardSecret[]>(KEYS.cards, []);
    let imported = 0;
    let duplicated = 0;
    raw.forEach((line) => {
      const content = line.trim();
      if (!content) return;
      if (existing.has(content)) {
        duplicated++;
        return;
      }
      existing.add(content);
      cards.push({ id: uid("card_"), productId, content, status: "unsold", createdAt: Date.now() });
      imported++;
    });
    storage.set(KEYS.cards, cards);
    return delay({ imported, duplicated });
  }

  /** 分配卡密给订单 */
  async allocate(orderId: string, productId: string, qty: number): Promise<CardSecret[]> {
    const cards = storage.get<CardSecret[]>(KEYS.cards, []);
    const available = cards.filter((c) => c.productId === productId && c.status === "unsold");
    if (available.length < qty) throw new Error("卡密库存不足");
    const allocated = available.slice(0, qty);
    const now = Date.now();
    allocated.forEach((c) => {
      c.status = "sold";
      c.orderId = orderId;
      c.soldAt = now;
    });
    storage.set(KEYS.cards, cards);
    return delay(allocated);
  }

  /** 删除卡密 */
  async remove(id: string): Promise<void> {
    const cards = storage.get<CardSecret[]>(KEYS.cards, []).filter((c) => c.id !== id);
    storage.set(KEYS.cards, cards);
    return delay(undefined);
  }
}

export const cardService = new CardService();
