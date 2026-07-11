/** 金额格式化:分 -> 元(此处直接按元处理) */
export function money(n: number, withSymbol = true): string {
  const v = (Number(n) || 0).toFixed(2);
  return withSymbol ? `¥${v}` : v;
}

/** 千分位数字 */
export function num(n: number): string {
  return (Number(n) || 0).toLocaleString("zh-CN");
}

/** 紧凑数字 1.2万 3.4亿 */
export function compact(n: number): string {
  const v = Number(n) || 0;
  if (v >= 1e8) return (v / 1e8).toFixed(2) + "亿";
  if (v >= 1e4) return (v / 1e4).toFixed(1) + "万";
  return v.toString();
}

/** 时间格式化 */
export function fmtDate(ts?: number, withTime = true): string {
  if (!ts) return "-";
  const d = new Date(ts);
  const pad = (x: number) => x.toString().padStart(2, "0");
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  if (!withTime) return date;
  return `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 相对时间 */
export function fromNow(ts?: number): string {
  if (!ts) return "-";
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "刚刚";
  if (min < 60) return `${min} 分钟前`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} 天前`;
  return fmtDate(ts, false);
}

/** 卡密脱敏 */
export function maskSecret(s: string): string {
  if (!s) return "";
  if (s.length <= 6) return s[0] + "****";
  return s.slice(0, 3) + "****" + s.slice(-4);
}

/** 百分比 */
export function pct(n: number, digits = 1): string {
  return (Number(n) || 0).toFixed(digits) + "%";
}

/** 订单号生成 */
export function genOrderNo(): string {
  const d = new Date();
  const pad = (x: number) => x.toString().padStart(2, "0");
  const ts = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  const r = Math.floor(Math.random() * 9000 + 1000);
  return `CH${ts}${r}`;
}
