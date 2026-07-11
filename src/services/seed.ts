import { storage, KEYS } from "./storage";
import * as T from "../types";
import { uid, genOrderNo } from "../lib/utils";

const now = Date.now();
const DAY = 86400000;

// ============ 平台配置 ============
const platform: T.PlatformConfig = {
  siteName: "卡策云商 CardHub",
  siteUrl: "https://cardhub.example.com",
  icp: "沪ICP备2025XXXXXX号",
  commission: 0.02,
  autoWithdrawLimit: 500,
  depositRequired: true,
  depositAmount: 1000,
  registerEnabled: true,
  logo: "",
  description: "企业级数字商品发卡平台,商户入驻、自动发卡、预售、双轨提现、易支付对接",
  keywords: "发卡,卡密,数字商品,自动发卡,易支付,商户入驻",
  customerService: "support@cardhub.example.com",
};

const yipay: T.YiPayConfig = {
  pid: "10086",
  key: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
  gateway: "https://pay.exampleepay.com/submit.php",
  notifyUrl: "https://cardhub.example.com/api/pay/notify",
  returnUrl: "https://cardhub.example.com/pay/return",
  enabled: true,
};

// ============ 管理员 ============
const admins: T.Admin[] = [
  { id: uid("adm_"), account: "admin", password: "admin123", name: "超级管理员", role: "super", permissions: ["*"], createdAt: now - 90 * DAY },
  { id: uid("adm_"), account: "finance", password: "finance123", name: "财务专员", role: "finance", permissions: ["finance", "payment", "withdraw"], createdAt: now - 60 * DAY },
  { id: uid("adm_"), account: "audit", password: "audit123", name: "审核专员", role: "audit", permissions: ["merchants", "products", "users"], createdAt: now - 50 * DAY },
];

// ============ 用户 ============
const users: T.User[] = [
  { id: "u_buyer", account: "user", password: "user123", nickname: "默认买家", role: "user", balance: 86.5, status: "active", verified: true, level: 3, tags: ["高频"], createdAt: now - 80 * DAY, lastLoginAt: now - DAY },
  { id: "u_demo", account: "demo@cardhub.com", password: "demo123", nickname: "体验用户", role: "user", balance: 0, status: "active", verified: false, level: 1, tags: [], createdAt: now - 10 * DAY },
];

// 商户登录账号
const merchantUsers: T.User[] = [];

// ============ 商户(7 家,用于排名展示) ============
interface SeedMerchant {
  code: string; name: string; type: T.MerchantType; level: T.MerchantLevel; rate: number; deposit: number; creditScore: number; totalSales: number; totalAmount: number; rating: number; ratingCount: number; category: string; intro: string; notice: string; themeColor: string;
}

const seedMerchants: SeedMerchant[] = [
  { code: "acme-digital", name: "极数工坊", type: "enterprise", level: 5, rate: 0.015, deposit: 20000, creditScore: 98, totalSales: 18642, totalAmount: 892340, rating: 4.9, ratingCount: 3210, category: "卡密", intro: "专注数字商品自动发卡 8 年,服务超百万笔订单,品质保障。", notice: "本店所有商品均自动发货,如有疑问请联系客服。", themeColor: "#1E5AA8" },
  { code: "nebula-keys", name: "星海卡铺", type: "enterprise", level: 5, rate: 0.015, deposit: 20000, creditScore: 96, totalSales: 15320, totalAmount: 712880, rating: 4.8, ratingCount: 2680, category: "账号", intro: "游戏账号、激活码一站式供应,源头供应商。", notice: "新上架多款热门游戏激活码,欢迎选购。", themeColor: "#0E3A70" },
  { code: "codeforge", name: "码造工场", type: "enterprise", level: 4, rate: 0.02, deposit: 10000, creditScore: 94, totalSales: 12580, totalAmount: 548210, rating: 4.7, ratingCount: 1980, category: "软件", intro: "软件授权、序列号专业服务商。", notice: "工作日 9:00-21:00 客服在线。", themeColor: "#174A8C" },
  { code: "skyrecharge", name: "天际充能", type: "personal", level: 4, rate: 0.025, deposit: 5000, creditScore: 92, totalSales: 9840, totalAmount: 312540, rating: 4.6, ratingCount: 1420, category: "代充", intro: "各类会员、点券代充,极速到账。", notice: "代充商品请准确填写账号信息。", themeColor: "#1E5AA8" },
  { code: "scholar-net", name: "学海资源", type: "enterprise", level: 3, rate: 0.025, deposit: 5000, creditScore: 90, totalSales: 7621, totalAmount: 198420, rating: 4.5, ratingCount: 980, category: "课程", intro: "教培课程、学习资料数字交付。", notice: "课程激活后不支持退款,请确认需求。", themeColor: "#C8A24B" },
  { code: "vip-club", name: "权益汇", type: "enterprise", level: 3, rate: 0.025, deposit: 5000, creditScore: 88, totalSales: 6420, totalAmount: 156320, rating: 4.4, ratingCount: 760, category: "会员", intro: "视频、音乐、网盘会员账号供应。", notice: "会员账号为共享号,介意慎拍。", themeColor: "#1E5AA8" },
  { code: "newbie-shop", name: "新锐数码", type: "personal", level: 1, rate: 0.03, deposit: 1000, creditScore: 85, totalSales: 320, totalAmount: 8650, rating: 4.2, ratingCount: 42, category: "卡密", intro: "新入驻商户,主营数码激活码。", notice: "新店开业,部分商品限时优惠。", themeColor: "#4A7FB8" },
];

const merchants: T.Merchant[] = [];
const products: T.Product[] = [];
const cards: T.CardSecret[] = [];
const orders: T.Order[] = [];
const reviews: T.ProductReview[] = [];
const incomes: T.IncomeRecord[] = [];
const wallets: T.Wallet[] = [];

// 商品模板
const productTemplates: Record<string, { name: string; price: number; originalPrice?: number; desc: string; delivery: T.DeliveryType }[]> = {
  卡密: [
    { name: "Steam 充值卡 100元", price: 96.5, originalPrice: 100, desc: "官方充值卡,自动发货,支持国区。", delivery: "auto" },
    { name: "苹果 Gift Card 50美元", price: 348, originalPrice: 360, desc: "美区 Apple Gift Card,可充值 App Store。", delivery: "auto" },
    { name: "Google Play 礼品卡 10美元", price: 72, desc: "美区谷歌礼品卡,自动发卡。", delivery: "auto" },
    { name: "Netflix 礼品卡 100元", price: 95, originalPrice: 100, desc: "Netflix 官方礼品卡,可用于订阅。", delivery: "auto" },
  ],
  账号: [
    { name: "Steam 精品游戏账号(含 20+ 游戏)", price: 580, desc: "源头账号,可改密改绑,放心使用。", delivery: "auto" },
    { name: "Epic 游戏账号(含 GTA5)", price: 89, desc: "已购 GTA5,可改邮箱。", delivery: "auto" },
    { name: "PSN 港服账号(含余额 200)", price: 260, desc: "港服账号,含余额,可改密。", delivery: "manual" },
  ],
  软件: [
    { name: "JetBrains 全家桶授权(1年)", price: 198, originalPrice: 699, desc: "正版授权,激活码自动发货。", delivery: "auto" },
    { name: "Microsoft 365 家庭版(1年)", price: 268, originalPrice: 499, desc: "6 人共享,正版授权。", delivery: "auto" },
    { name: "Adobe Creative Cloud 摄影计划", price: 468, desc: "正版 PS + LR,激活码发货。", delivery: "auto" },
    { name: "WPS 超级会员 Pro(1年)", price: 88, originalPrice: 199, desc: "WPS 超级会员,自动激活。", delivery: "auto" },
  ],
  代充: [
    { name: "原月月卡代充", price: 28, desc: "原神月卡代充,需提供账号。", delivery: "manual" },
    { name: "腾讯视频 VIP 月卡代充", price: 15, originalPrice: 25, desc: "极速到账,需提供手机号。", delivery: "manual" },
    { name: "Spotify Premium 月卡代充", price: 18, desc: "全球区代充,48 小时到账。", delivery: "manual" },
  ],
  课程: [
    { name: "前端工程师进阶课(全套)", price: 299, originalPrice: 599, desc: "含 80 课时,激活码发货。", delivery: "auto" },
    { name: "Python 数据分析实战", price: 168, desc: "含源码与数据集,激活码发货。", delivery: "auto" },
    { name: "设计师 UI 进阶训练营", price: 388, originalPrice: 699, desc: "直播录播全套,激活码发货。", delivery: "auto" },
  ],
  会员: [
    { name: "B 站大会员年卡(共享)", price: 88, originalPrice: 148, desc: "共享账号,有效期 1 年。", delivery: "auto" },
    { name: "百度网盘 SVIP 年卡(共享)", price: 78, desc: "共享账号,自动发货。", delivery: "auto" },
    { name: "Spotify Premium 年卡(共享)", price: 98, desc: "全球区共享,自动发货。", delivery: "auto" },
  ],
};

seedMerchants.forEach((sm, idx) => {
  const mId = `m_${sm.code}`;
  const uId = `u_${sm.code}`;
  merchantUsers.push({
    id: uId, account: sm.code, password: "merchant123", nickname: sm.name + " 店长", role: "merchant", balance: 0, status: "active", verified: true, level: sm.level, tags: [], createdAt: now - (90 - idx * 5) * DAY, lastLoginAt: now - idx * DAY,
  });

  const categories: T.Category[] = [{ id: `cat_${sm.code}_0`, name: "全部", sort: 0 }, { id: `cat_${sm.code}_1`, name: sm.category, sort: 1 }, { id: `cat_${sm.code}_2`, name: "热销", sort: 2 }];

  merchants.push({
    id: mId, userId: uId, code: sm.code, name: sm.name, logo: "", intro: sm.intro, notice: sm.notice, categories, type: sm.type, status: "approved", level: sm.level, rate: sm.rate, deposit: sm.deposit, depositPaid: true, creditScore: sm.creditScore, totalSales: sm.totalSales, totalAmount: sm.totalAmount, rating: sm.rating, ratingCount: sm.ratingCount, themeColor: sm.themeColor, banner: "", contact: "service@" + sm.code + ".com", createdAt: now - (90 - idx * 5) * DAY,
  });

  // 钱包
  wallets.push({
    merchantId: mId, available: Math.round(sm.totalAmount * 0.4 * 100) / 100, frozen: Math.round(sm.totalAmount * 0.1 * 100) / 100, pending: Math.round(sm.totalAmount * 0.05 * 100) / 100, total: sm.totalAmount,
  });

  // 商品
  const templates = productTemplates[sm.category] || productTemplates["卡密"];
  templates.forEach((tpl, pIdx) => {
    const pId = `p_${sm.code}_${pIdx}`;
    const stock = Math.floor(Math.random() * 200) + 20;
    const sold = Math.floor(sm.totalSales / templates.length) + pIdx * 10;
    const isPresale = pIdx === templates.length - 1 && idx < 2;
    products.push({
      id: pId, merchantId: mId, name: tpl.name, categoryId: categories[1].id, price: tpl.price, originalPrice: tpl.originalPrice, stock, sold, limit: 5, description: tpl.desc, image: "", delivery: tpl.delivery, status: "on_sale", isPresale, sort: pIdx, createdAt: now - (60 - pIdx * 3) * DAY,
    });
    // 卡密库存
    const cardCount = Math.min(stock, 8);
    for (let c = 0; c < cardCount; c++) {
      cards.push({
        id: uid("card_"), productId: pId, content: genCardContent(sm.category, c), status: "unsold", createdAt: now - (50 - c) * DAY,
      });
    }
    // 评价
    if (pIdx === 0) {
      reviews.push({ id: uid("rev_"), productId: pId, merchantId: mId, userId: "u_buyer", nickname: "默认买家", rating: 5, content: "发货很快,卡密可用,好评。", createdAt: now - 5 * DAY });
      reviews.push({ id: uid("rev_"), productId: pId, merchantId: mId, userId: "u_demo", nickname: "体验用户", rating: 5, content: "自动发货,方便快捷。", createdAt: now - 3 * DAY });
      reviews.push({ id: uid("rev_"), productId: pId, merchantId: mId, userId: "u_demo", nickname: "匿名用户", rating: 4, content: "商品正常,价格合理。", createdAt: now - 1 * DAY });
    }
  });
});

// 卡密内容生成
function genCardContent(cat: string, idx: number): string {
  const prefix: Record<string, string> = { 卡密: "ST", 账号: "AC", 软件: "SW", 代充: "RC", 课程: "ED", 会员: "VIP" };
  const p = prefix[cat] || "CD";
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  const rand2 = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${p}-${idx.toString().padStart(4, "0")}-${rand}-${rand2}`;
}

// ============ 历史订单(为排名/统计提供数据) ============
const statuses: T.OrderStatus[] = ["paid", "shipped", "paid", "shipped", "paid", "closed", "refunded"];
for (let i = 0; i < 48; i++) {
  const m = merchants[i % merchants.length];
  const mProducts = products.filter((p) => p.merchantId === m.id);
  if (!mProducts.length) continue;
  const p = mProducts[i % mProducts.length];
  const qty = (i % 3) + 1;
  const amount = +(p.price * qty).toFixed(2);
  const fee = +(amount * m.rate).toFixed(2);
  const created = now - (i * 6 + 2) * 3600000;
  const status = i % 11 === 10 ? "refunded" : statuses[i % statuses.length];
  const order: T.Order = {
    id: uid("ord_"), orderNo: genOrderNo(), userId: i % 3 === 0 ? "u_buyer" : undefined, merchantId: m.id, items: [{ productId: p.id, name: p.name, price: p.price, qty }], amount, fee, contact: i % 2 === 0 ? "buyer@example.com" : "138****8888", status, payChannel: "yipay", payAt: created + 120000, shipAt: status === "shipped" || status === "closed" ? created + 240000 : undefined, ip: "114.114." + (i % 255) + "." + ((i * 7) % 255), createdAt: created, mark: i % 9 === 0 ? "大额" : undefined, refundReason: status === "refunded" ? "买家申请-卡密不可用" : undefined,
  };
  orders.push(order);
  // 收入记录
  if (status === "paid" || status === "shipped" || status === "closed") {
    incomes.push({ id: uid("inc_"), merchantId: m.id, orderId: order.id, amount: +(amount - fee).toFixed(2), fee, type: "sale", createdAt: created + 240000 });
  } else if (status === "refunded") {
    incomes.push({ id: uid("inc_"), merchantId: m.id, orderId: order.id, amount: -amount, fee: 0, type: "refund", createdAt: created + 3600000 });
  }
}

// 排序订单按时间倒序
orders.sort((a, b) => b.createdAt - a.createdAt);

// ============ 提现记录 ============
const withdraws: T.WithdrawRecord[] = [
  { id: uid("wd_"), merchantId: merchants[0].id, amount: 1200, channel: "alipay", account: "buyer@example.com", status: "paid", autoThreshold: 500, voucher: "WD20250701", createdAt: now - 5 * DAY, paidAt: now - 4 * DAY },
  { id: uid("wd_"), merchantId: merchants[1].id, amount: 800, channel: "bank", account: "6222****1234", status: "paid", autoThreshold: 500, createdAt: now - 3 * DAY, paidAt: now - 3 * DAY },
  { id: uid("wd_"), merchantId: merchants[2].id, amount: 1500, channel: "alipay", account: "m2@example.com", status: "manual_pending", autoThreshold: 500, createdAt: now - 1 * DAY },
  { id: uid("wd_"), merchantId: merchants[3].id, amount: 320, channel: "wechat", account: "wx_****", status: "auto_pending", autoThreshold: 500, createdAt: now - 2 * 3600000 },
];

// ============ 内容 ============
const notices: T.Notice[] = [
  { id: uid("ntc_"), title: "平台服务协议更新通知", content: "为提供更优质的服务,平台服务协议已于近期更新,请商户与用户及时查阅。", type: "system", status: "published", createdAt: now - 3 * DAY },
  { id: uid("ntc_"), title: "夏季商户扶持计划启动", content: "新入驻商户首月费率优惠至 1.5%,欢迎符合条件者申请。", type: "merchant", status: "published", createdAt: now - 7 * DAY },
  { id: uid("ntc_"), title: "订单查询功能升级", content: "订单查询现支持订单号与邮箱/手机双重校验,更安全。", type: "user", status: "published", createdAt: now - 10 * DAY },
];

const docs: T.DocPage[] = [
  { id: uid("doc_"), slug: "about", title: "关于我们", content: "卡策云商 CardHub 是企业级数字商品发卡平台,致力于为商户与买家提供安全、高效、可信赖的交易环境。", category: "平台", createdAt: now - 30 * DAY },
  { id: uid("doc_"), slug: "help", title: "购物帮助", content: "1. 选择商品并下单;2. 跳转易支付完成付款;3. 自动发卡即时查看卡密;4. 凭订单号随时查询。", category: "帮助", createdAt: now - 30 * DAY },
  { id: uid("doc_"), slug: "merchant-guide", title: "商户入驻指南", content: "注册账号 → 选择入驻类型 → 提交资质 → 缴纳保证金 → 管理员审核 → 开通店铺 → 配置商品。", category: "商户", createdAt: now - 30 * DAY },
  { id: uid("doc_"), slug: "agreement", title: "用户服务协议", content: "欢迎使用卡策云商平台。使用本平台服务即视为您同意本协议全部条款。", category: "法律", createdAt: now - 30 * DAY },
  { id: uid("doc_"), slug: "privacy", title: "隐私政策", content: "本平台重视用户隐私保护,仅收集必要信息用于交易与服务。", category: "法律", createdAt: now - 30 * DAY },
];

const banners: T.Banner[] = [
  { id: uid("bn_"), title: "企业级发卡中台", image: "", link: "/onboarding", sort: 0, enabled: true },
  { id: uid("bn_"), title: "商户入驻享首月费率优惠", image: "", link: "/onboarding", sort: 1, enabled: true },
];

const links: T.FriendLink[] = [
  { id: uid("lnk_"), name: "易支付", url: "https://www.exampleepay.com", sort: 0 },
  { id: uid("lnk_"), name: "阿里云", url: "https://www.aliyun.com", sort: 1 },
];

// ============ 营销 ============
const coupons: T.Coupon[] = [
  { id: uid("cp_"), name: "新人立减 5 元", type: "amount", value: 5, minSpend: 20, total: 1000, used: 320, startAt: now - 20 * DAY, endAt: now + 40 * DAY, status: "active" },
  { id: uid("cp_"), name: "满 100 减 10", type: "amount", value: 10, minSpend: 100, total: 500, used: 88, startAt: now - 10 * DAY, endAt: now + 20 * DAY, status: "active" },
  { id: uid("cp_"), name: "9 折券", type: "percent", value: 10, minSpend: 50, total: 2000, used: 1500, startAt: now - 30 * DAY, endAt: now - 1 * DAY, status: "expired" },
];

// ============ 风控 ============
const riskRules: T.RiskRule[] = [
  { id: uid("rr_"), name: "同 IP 5 分钟限购 3 次", type: "ip_freq", threshold: "3/5min", action: "block", enabled: true },
  { id: uid("rr_"), name: "单笔金额超 5000 审核", type: "amount", threshold: "5000", action: "review", enabled: true },
  { id: uid("rr_"), name: "凌晨异常时段警告", type: "time", threshold: "02:00-05:00", action: "warn", enabled: false },
  { id: uid("rr_"), name: "同设备指纹限购", type: "device", threshold: "1/device/day", action: "block", enabled: true },
];

const blacklist: T.BlacklistItem[] = [
  { id: uid("bl_"), type: "ip", value: "123.45.67.89", reason: "高频刷单", createdAt: now - 5 * DAY },
  { id: uid("bl_"), type: "account", value: "spam@tmp.com", reason: "恶意退款", createdAt: now - 8 * DAY },
];

// ============ 写入 ============
export function seed(force = false): void {
  if (!force && storage.has(KEYS.seeded)) return;

  storage.set(KEYS.platform, platform);
  storage.set(KEYS.yipay, yipay);
  storage.set(KEYS.admins, admins);
  storage.set(KEYS.users, [...users, ...merchantUsers]);
  storage.set(KEYS.merchants, merchants);
  storage.set(KEYS.products, products);
  storage.set(KEYS.cards, cards);
  storage.set(KEYS.orders, orders);
  storage.set(KEYS.wallets, wallets);
  storage.set(KEYS.withdraws, withdraws);
  storage.set(KEYS.incomes, incomes);
  storage.set(KEYS.reviews, reviews);
  storage.set(KEYS.favorites, [] as T.Favorite[]);
  storage.set(KEYS.messages, [] as T.Message[]);
  storage.set(KEYS.opLogs, [] as T.OperationLog[]);
  storage.set(KEYS.loginLogs, [] as T.LoginLog[]);
  storage.set(KEYS.paymentLogs, [] as T.PaymentLog[]);
  storage.set(KEYS.notices, notices);
  storage.set(KEYS.docs, docs);
  storage.set(KEYS.banners, banners);
  storage.set(KEYS.links, links);
  storage.set(KEYS.coupons, coupons);
  storage.set(KEYS.riskRules, riskRules);
  storage.set(KEYS.blacklist, blacklist);
  storage.set(KEYS.seeded, true);
}

export function resetSeed(): void {
  storage.clearAll();
  seed(true);
}
