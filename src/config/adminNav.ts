import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Users, Store, Package, ShoppingCart, Wallet, CreditCard,
  ShieldAlert, Trophy, FileText, Megaphone, Settings, UserCog, ScrollText,
  BarChart3, Lock, Code2, ListTodo, Zap,
} from "lucide-react";

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}
export interface NavGroup {
  key: string;
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

// 113 项管理功能,17 大模块
export const adminNav: NavGroup[] = [
  {
    key: "workbench", label: "工作台", icon: LayoutDashboard,
    items: [
      { path: "/admin", label: "数据概览", icon: LayoutDashboard },
      { path: "/admin/todo", label: "待办事项", icon: ListTodo },
      { path: "/admin/shortcuts", label: "快捷入口", icon: Zap },
      { path: "/admin/notice", label: "系统公告", icon: Megaphone },
    ],
  },
  {
    key: "users", label: "用户管理", icon: Users,
    items: [
      { path: "/admin/users", label: "用户列表", icon: Users },
      { path: "/admin/users/new", label: "新增用户", icon: Users },
      { path: "/admin/users/ban", label: "封禁/解封", icon: Users },
      { path: "/admin/users/balance", label: "余额调整", icon: Users },
      { path: "/admin/users/verify", label: "实名审核", icon: Users },
      { path: "/admin/users/tags", label: "用户标签", icon: Users },
      { path: "/admin/users/level", label: "用户等级", icon: Users },
    ],
  },
  {
    key: "merchants", label: "商户管理", icon: Store,
    items: [
      { path: "/admin/merchants", label: "商户列表", icon: Store },
      { path: "/admin/merchants/audit", label: "入驻审核", icon: Store },
      { path: "/admin/merchants/ban", label: "封禁/解封", icon: Store },
      { path: "/admin/merchants/level", label: "等级管理", icon: Store },
      { path: "/admin/merchants/rate", label: "费率设置", icon: Store },
      { path: "/admin/merchants/deposit", label: "保证金", icon: Store },
      { path: "/admin/merchants/tags", label: "商户标签", icon: Store },
      { path: "/admin/merchants/type", label: "商户类型", icon: Store },
    ],
  },
  {
    key: "products", label: "商品管理", icon: Package,
    items: [
      { path: "/admin/products", label: "商品列表", icon: Package },
      { path: "/admin/products/audit", label: "商品审核", icon: Package },
      { path: "/admin/products/violation", label: "违规下架", icon: Package },
      { path: "/admin/products/categories", label: "分类管理", icon: Package },
      { path: "/admin/products/tags", label: "商品标签", icon: Package },
      { path: "/admin/products/reviews", label: "商品评价", icon: Package },
      { path: "/admin/products/stock", label: "库存监控", icon: Package },
    ],
  },
  {
    key: "orders", label: "订单管理", icon: ShoppingCart,
    items: [
      { path: "/admin/orders", label: "订单列表", icon: ShoppingCart },
      { path: "/admin/orders/exception", label: "异常处理", icon: ShoppingCart },
      { path: "/admin/orders/refund", label: "退款管理", icon: ShoppingCart },
      { path: "/admin/orders/export", label: "订单导出", icon: ShoppingCart },
      { path: "/admin/orders/mark", label: "订单标记", icon: ShoppingCart },
      { path: "/admin/orders/batch", label: "批量发货", icon: ShoppingCart },
    ],
  },
  {
    key: "finance", label: "财务管理", icon: Wallet,
    items: [
      { path: "/admin/finance", label: "财务总览", icon: Wallet },
      { path: "/admin/finance/income", label: "收入明细", icon: Wallet },
      { path: "/admin/finance/fee", label: "手续费", icon: Wallet },
      { path: "/admin/finance/withdraw", label: "提现管理", icon: Wallet },
      { path: "/admin/finance/withdraw/auto", label: "自动提现配置", icon: Wallet },
      { path: "/admin/finance/flow", label: "资金流水", icon: Wallet },
      { path: "/admin/finance/statement", label: "对账单", icon: Wallet },
      { path: "/admin/finance/invoice", label: "发票管理", icon: Wallet },
    ],
  },
  {
    key: "payment", label: "支付管理", icon: CreditCard,
    items: [
      { path: "/admin/payment/yipay", label: "易支付配置", icon: CreditCard },
      { path: "/admin/payment/channels", label: "通道管理", icon: CreditCard },
      { path: "/admin/payment/logs", label: "支付日志", icon: CreditCard },
      { path: "/admin/payment/callbacks", label: "回调日志", icon: CreditCard },
      { path: "/admin/payment/refund", label: "退款处理", icon: CreditCard },
      { path: "/admin/payment/stats", label: "支付统计", icon: CreditCard },
      { path: "/admin/payment/test", label: "支付测试", icon: CreditCard },
    ],
  },
  {
    key: "risk", label: "风控管理", icon: ShieldAlert,
    items: [
      { path: "/admin/risk/rules", label: "风控规则", icon: ShieldAlert },
      { path: "/admin/risk/monitor", label: "异常监控", icon: ShieldAlert },
      { path: "/admin/risk/blacklist", label: "黑名单", icon: ShieldAlert },
      { path: "/admin/risk/anti-brush", label: "防刷设置", icon: ShieldAlert },
      { path: "/admin/risk/ip", label: "IP 限制", icon: ShieldAlert },
      { path: "/admin/risk/device", label: "设备指纹", icon: ShieldAlert },
      { path: "/admin/risk/logs", label: "风控日志", icon: ShieldAlert },
    ],
  },
  {
    key: "ranking", label: "排行榜管理", icon: Trophy,
    items: [
      { path: "/admin/ranking/rules", label: "排名规则", icon: Trophy },
      { path: "/admin/ranking/refresh", label: "数据刷新", icon: Trophy },
      { path: "/admin/ranking/featured", label: "推荐商户", icon: Trophy },
      { path: "/admin/ranking/config", label: "榜单配置", icon: Trophy },
      { path: "/admin/ranking/home", label: "首页推荐", icon: Trophy },
    ],
  },
  {
    key: "content", label: "内容管理", icon: FileText,
    items: [
      { path: "/admin/content/site", label: "官网内容", icon: FileText },
      { path: "/admin/content/notice", label: "公告管理", icon: FileText },
      { path: "/admin/content/docs", label: "帮助文档", icon: FileText },
      { path: "/admin/content/banner", label: "轮播图", icon: FileText },
      { path: "/admin/content/links", label: "友情链接", icon: FileText },
      { path: "/admin/content/page", label: "单页管理", icon: FileText },
      { path: "/admin/content/news", label: "新闻资讯", icon: FileText },
    ],
  },
  {
    key: "marketing", label: "营销管理", icon: Megaphone,
    items: [
      { path: "/admin/marketing/coupon", label: "优惠券", icon: Megaphone },
      { path: "/admin/marketing/discount", label: "满减活动", icon: Megaphone },
      { path: "/admin/marketing/promo", label: "推广链接", icon: Megaphone },
      { path: "/admin/marketing/invite", label: "邀请奖励", icon: Megaphone },
      { path: "/admin/marketing/seckill", label: "限时秒杀", icon: Megaphone },
      { path: "/admin/marketing/group", label: "拼团活动", icon: Megaphone },
    ],
  },
  {
    key: "system", label: "系统设置", icon: Settings,
    items: [
      { path: "/admin/system/basic", label: "基础设置", icon: Settings },
      { path: "/admin/system/info", label: "平台信息", icon: Settings },
      { path: "/admin/system/agreement", label: "注册协议", icon: Settings },
      { path: "/admin/system/email", label: "邮件模板", icon: Settings },
      { path: "/admin/system/sms", label: "短信模板", icon: Settings },
      { path: "/admin/system/upload", label: "上传配置", icon: Settings },
      { path: "/admin/system/cache", label: "缓存管理", icon: Settings },
    ],
  },
  {
    key: "rbac", label: "权限管理", icon: UserCog,
    items: [
      { path: "/admin/rbac/admins", label: "管理员列表", icon: UserCog },
      { path: "/admin/rbac/roles", label: "角色管理", icon: UserCog },
      { path: "/admin/rbac/permissions", label: "权限分配", icon: UserCog },
      { path: "/admin/rbac/logs", label: "操作日志", icon: UserCog },
      { path: "/admin/rbac/dept", label: "部门管理", icon: UserCog },
    ],
  },
  {
    key: "logs", label: "日志管理", icon: ScrollText,
    items: [
      { path: "/admin/logs/operation", label: "操作日志", icon: ScrollText },
      { path: "/admin/logs/login", label: "登录日志", icon: ScrollText },
      { path: "/admin/logs/system", label: "系统日志", icon: ScrollText },
      { path: "/admin/logs/payment", label: "支付日志", icon: ScrollText },
      { path: "/admin/logs/api", label: "API 日志", icon: ScrollText },
      { path: "/admin/logs/error", label: "错误日志", icon: ScrollText },
    ],
  },
  {
    key: "stats", label: "统计分析", icon: BarChart3,
    items: [
      { path: "/admin/stats/trade", label: "交易统计", icon: BarChart3 },
      { path: "/admin/stats/user", label: "用户统计", icon: BarChart3 },
      { path: "/admin/stats/merchant", label: "商户统计", icon: BarChart3 },
      { path: "/admin/stats/product", label: "商品统计", icon: BarChart3 },
      { path: "/admin/stats/traffic", label: "流量统计", icon: BarChart3 },
      { path: "/admin/stats/region", label: "地区分析", icon: BarChart3 },
      { path: "/admin/stats/funnel", label: "转化漏斗", icon: BarChart3 },
    ],
  },
  {
    key: "security", label: "安全管理", icon: Lock,
    items: [
      { path: "/admin/security/ssl", label: "SSL 证书", icon: Lock },
      { path: "/admin/security/firewall", label: "防火墙", icon: Lock },
      { path: "/admin/security/backup", label: "数据备份", icon: Lock },
      { path: "/admin/security/sensitive", label: "敏感操作", icon: Lock },
      { path: "/admin/security/keys", label: "密钥管理", icon: Lock },
      { path: "/admin/security/audit", label: "安全审计", icon: Lock },
    ],
  },
  {
    key: "dev", label: "开发者", icon: Code2,
    items: [
      { path: "/admin/dev/api-doc", label: "API 文档", icon: Code2 },
      { path: "/admin/dev/keys", label: "接口密钥", icon: Code2 },
      { path: "/admin/dev/webhook", label: "Webhook", icon: Code2 },
      { path: "/admin/dev/sandbox", label: "沙箱测试", icon: Code2 },
      { path: "/admin/dev/sdk", label: "SDK 下载", icon: Code2 },
    ],
  },
];
