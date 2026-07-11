import type { YiPayConfig, YiPayParams, Order, CallbackParams, PaymentLog } from "../types";
import { storage, KEYS } from "./storage";
import { md5 } from "../lib/md5";
import { uid } from "../lib/utils";

/**
 * 易支付对接服务
 * 实现真实协议:MD5 签名、下单跳转参数、回调验签
 * 生产环境将 gateway/notify_url/return_url 指向真实地址即可
 */
class YiPayService {
  private defaultConfig: YiPayConfig = {
    pid: "10086",
    key: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
    gateway: "https://pay.exampleepay.com/submit.php",
    notifyUrl: "https://cardhub.example.com/api/pay/notify",
    returnUrl: "https://cardhub.example.com/pay/return",
    enabled: true,
  };

  config(): YiPayConfig {
    return storage.get<YiPayConfig>(KEYS.yipay, this.defaultConfig);
  }

  updateConfig(patch: Partial<YiPayConfig>): YiPayConfig {
    const next = { ...this.config(), ...patch };
    storage.set(KEYS.yipay, next);
    return next;
  }

  /** 签名:参数按 key 升序拼接 + key 拼接后 MD5(小写) */
  sign(params: Record<string, string>, key: string): string {
    const sorted = Object.keys(params)
      .filter((k) => params[k] !== "" && k !== "sign" && k !== "sign_type")
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join("&");
    return md5(sorted + key).toLowerCase();
  }

  /** 生成下单跳转参数(含签名) */
  buildPayment(order: Order): YiPayParams {
    const cfg = this.config();
    const params: Omit<YiPayParams, "sign" | "sign_type"> = {
      pid: cfg.pid,
      type: "alipay",
      out_trade_no: order.orderNo,
      notify_url: cfg.notifyUrl,
      return_url: cfg.returnUrl,
      name: order.items[0]?.name || "数字商品",
      money: order.amount.toFixed(2),
    };
    const sign = this.sign(params as Record<string, string>, cfg.key);
    return { ...params, sign, sign_type: "MD5" };
  }

  /** 构造跳转 URL(GET 方式) */
  buildGatewayUrl(order: Order): string {
    const cfg = this.config();
    const params = this.buildPayment(order);
    const qs = Object.entries(params)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");
    return `${cfg.gateway}?${qs}`;
  }

  /** 回调验签 */
  verifyCallback(params: CallbackParams): boolean {
    const cfg = this.config();
    const expected = this.sign(
      {
        pid: params.pid,
        trade_no: params.trade_no,
        out_trade_no: params.out_trade_no,
        type: params.type,
        name: params.name,
        money: params.money,
        trade_status: params.trade_status,
      },
      cfg.key
    );
    return expected === params.sign;
  }

  /** 记录支付日志 */
  logPayment(log: Omit<PaymentLog, "id" | "createdAt">): PaymentLog {
    const logs = storage.get<PaymentLog[]>(KEYS.paymentLogs, []);
    const full: PaymentLog = { ...log, id: uid("plog_"), createdAt: Date.now() };
    logs.unshift(full);
    storage.set(KEYS.paymentLogs, logs);
    return full;
  }

  paymentLogs(): PaymentLog[] {
    return storage.get<PaymentLog[]>(KEYS.paymentLogs, []);
  }
}

export const yipayService = new YiPayService();
