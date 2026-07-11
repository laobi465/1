// ============ 角色与状态 ============
export type Role = "visitor" | "user" | "merchant" | "admin" | "sub_admin";

export type UserStatus = "active" | "banned";
export type MerchantStatus = "pending" | "approved" | "rejected" | "banned";
export type MerchantType = "personal" | "enterprise";
export type MerchantLevel = 1 | 2 | 3 | 4 | 5;

export type ProductStatus = "draft" | "pending" | "on_sale" | "off_shelf" | "rejected";
export type DeliveryType = "auto" | "manual";

export type CardStatus = "unsold" | "sold" | "locked";

export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "closed"
  | "refunded"
  | "presale_pending";

export type PayChannel = "yipay" | "alipay" | "wechat";

export type WithdrawStatus = "auto_pending" | "manual_pending" | "paid" | "rejected";
export type WithdrawChannel = "alipay" | "wechat" | "bank";

export type AdminRole = "super" | "finance" | "audit" | "operation" | "support";

// ============ 分类 ============
export interface Category {
  id: string;
  name: string;
  icon?: string;
  sort: number;
}

// ============ 用户 ============
export interface User {
  id: string;
  account: string;
  password: string;
  nickname: string;
  role: Role;
  balance: number;
  status: UserStatus;
  verified: boolean;
  level: number;
  tags: string[];
  createdAt: number;
  lastLoginAt?: number;
}

// ============ 商户 ============
export interface Merchant {
  id: string;
  userId: string;
  code: string;
  name: string;
  logo: string;
  intro: string;
  notice: string;
  categories: Category[];
  type: MerchantType;
  status: MerchantStatus;
  level: MerchantLevel;
  rate: number;
  deposit: number;
  depositPaid: boolean;
  creditScore: number;
  totalSales: number;
  totalAmount: number;
  rating: number;
  ratingCount: number;
  themeColor: string;
  banner: string;
  contact: string;
  createdAt: number;
  auditReason?: string;
}

export interface MerchantRank {
  merchant: Merchant;
  sales: number;
  amount: number;
  rating: number;
  rank: number;
}

// ============ 商品 ============
export interface Product {
  id: string;
  merchantId: string;
  name: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sold: number;
  limit: number;
  description: string;
  image: string;
  delivery: DeliveryType;
  status: ProductStatus;
  isPresale: boolean;
  sort: number;
  createdAt: number;
  auditReason?: string;
}

export interface Presale {
  id: string;
  productId: string;
  merchantId: string;
  startAt: number;
  endAt: number;
  depositRate: number;
  limit: number;
  autoShip: boolean;
  booked: number;
}

// ============ 卡密 ============
export interface CardSecret {
  id: string;
  productId: string;
  content: string;
  status: CardStatus;
  orderId?: string;
  createdAt: number;
  soldAt?: number;
}

// ============ 订单 ============
export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  orderNo: string;
  userId?: string;
  merchantId: string;
  items: OrderItem[];
  amount: number;
  fee: number;
  contact: string;
  status: OrderStatus;
  payChannel: PayChannel;
  payAt?: number;
  shipAt?: number;
  ip: string;
  createdAt: number;
  cards?: CardSecret[];
  mark?: string;
  refundReason?: string;
}

// ============ 钱包与财务 ============
export interface Wallet {
  merchantId: string;
  available: number;
  frozen: number;
  pending: number;
  total: number;
}

export interface WithdrawRecord {
  id: string;
  merchantId: string;
  amount: number;
  channel: WithdrawChannel;
  account: string;
  status: WithdrawStatus;
  autoThreshold: number;
  voucher?: string;
  reason?: string;
  createdAt: number;
  paidAt?: number;
}

export interface IncomeRecord {
  id: string;
  merchantId: string;
  orderId: string;
  amount: number;
  fee: number;
  type: "sale" | "refund" | "withdraw";
  createdAt: number;
}

// ============ 评价 ============
export interface ProductReview {
  id: string;
  productId: string;
  merchantId: string;
  userId: string;
  nickname: string;
  rating: number;
  content: string;
  createdAt: number;
}

// ============ 收藏与消息 ============
export interface Favorite {
  id: string;
  userId: string;
  productId: string;
  createdAt: number;
}

export interface Message {
  id: string;
  userId: string;
  type: "system" | "order" | "presale" | "withdraw";
  title: string;
  content: string;
  read: boolean;
  createdAt: number;
}

// ============ 管理员与日志 ============
export interface Admin {
  id: string;
  account: string;
  password: string;
  name: string;
  role: AdminRole;
  permissions: string[];
  lastLoginAt?: number;
  createdAt: number;
}

export interface OperationLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  target: string;
  detail: string;
  ip: string;
  createdAt: number;
}

export interface LoginLog {
  id: string;
  account: string;
  role: Role | AdminRole;
  ip: string;
  ua: string;
  success: boolean;
  createdAt: number;
}

// ============ 支付配置 ============
export interface YiPayConfig {
  pid: string;
  key: string;
  gateway: string;
  notifyUrl: string;
  returnUrl: string;
  enabled: boolean;
}

export interface PaymentLog {
  id: string;
  orderId: string;
  orderNo: string;
  channel: PayChannel;
  amount: number;
  status: "created" | "success" | "failed" | "callback";
  params?: string;
  createdAt: number;
}

// ============ 平台配置 ============
export interface PlatformConfig {
  siteName: string;
  siteUrl: string;
  icp: string;
  commission: number;
  autoWithdrawLimit: number;
  depositRequired: boolean;
  depositAmount: number;
  registerEnabled: boolean;
  logo: string;
  description: string;
  keywords: string;
  customerService: string;
}

// ============ 内容 ============
export interface Notice {
  id: string;
  title: string;
  content: string;
  type: "system" | "merchant" | "user";
  status: "draft" | "published";
  createdAt: number;
}

export interface DocPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  createdAt: number;
}

export interface Banner {
  id: string;
  title: string;
  image: string;
  link: string;
  sort: number;
  enabled: boolean;
}

export interface FriendLink {
  id: string;
  name: string;
  url: string;
  sort: number;
}

// ============ 营销 ============
export interface Coupon {
  id: string;
  name: string;
  type: "amount" | "percent";
  value: number;
  minSpend: number;
  total: number;
  used: number;
  startAt: number;
  endAt: number;
  status: "active" | "expired" | "disabled";
}

// ============ 风控 ============
export interface RiskRule {
  id: string;
  name: string;
  type: "ip_freq" | "device" | "amount" | "time";
  threshold: string;
  action: "block" | "review" | "warn";
  enabled: boolean;
}

export interface BlacklistItem {
  id: string;
  type: "ip" | "account" | "device";
  value: string;
  reason: string;
  createdAt: number;
}

// ============ 仪表盘统计 ============
export interface DashboardStats {
  totalAmount: number;
  totalOrders: number;
  totalUsers: number;
  totalMerchants: number;
  totalProducts: number;
  todayAmount: number;
  todayOrders: number;
  todayUsers: number;
  pendingMerchants: number;
  pendingWithdraws: number;
  pendingProducts: number;
  platformFee: number;
  amountTrend: { date: string; value: number }[];
  orderTrend: { date: string; value: number }[];
}

// ============ 通用分页 ============
export interface Paged<T> {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
}

// ============ 购物车 ============
export interface CartItem {
  productId: string;
  merchantId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
}

// ============ 入驻申请 ============
export interface OnboardingPayload {
  userId: string;
  name: string;
  type: MerchantType;
  code: string;
  contact: string;
  intro: string;
  license?: string;
  idCard?: string;
}

export interface RegisterPayload {
  account: string;
  password: string;
  nickname?: string;
}

// ============ 易支付参数 ============
export interface YiPayParams {
  pid: string;
  type: string;
  out_trade_no: string;
  notify_url: string;
  return_url: string;
  name: string;
  money: string;
  sign: string;
  sign_type: "MD5";
}

export interface CallbackParams {
  pid: string;
  trade_no: string;
  out_trade_no: string;
  type: string;
  name: string;
  money: string;
  trade_status: string;
  sign: string;
  sign_type: string;
}
