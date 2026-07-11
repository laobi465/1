import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// 重新导出,便于服务层统一从 utils 引入
export type { Paged } from "../types";
export { genOrderNo } from "./format";

/** 合并 className,处理 tailwind 冲突 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 生成唯一 ID */
export function uid(prefix = ""): string {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 8);
  return `${prefix}${t}${r}`;
}

/** 模拟网络延迟 */
export function delay<T>(value: T, ms = 120): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/** 分页 */
export function paginate<T>(list: T[], page = 1, pageSize = 10): { rows: T[]; total: number; page: number; pageSize: number; pages: number } {
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), pages);
  const rows = list.slice((p - 1) * pageSize, p * pageSize);
  return { rows, total, page: p, pageSize, pages };
}
