import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Package, Layers, KeyRound, Clock, ShoppingCart,
  Wallet, Banknote, Receipt, Store, Palette, Link2, TrendingUp,
  BarChart3, User, ShieldCheck, Terminal,
} from "lucide-react";
import type { NavGroup } from "./adminNav";

export const merchantNav: NavGroup[] = [
  {
    key: "workbench", label: "工作台", icon: LayoutDashboard,
    items: [{ path: "/merchant", label: "数据概览", icon: LayoutDashboard }],
  },
  {
    key: "products", label: "商品管理", icon: Package,
    items: [
      { path: "/merchant/products", label: "商品列表", icon: Package },
      { path: "/merchant/products/new", label: "新增商品", icon: Package },
      { path: "/merchant/categories", label: "商品分类", icon: Layers },
    ],
  },
  {
    key: "cards", label: "卡密库存", icon: KeyRound,
    items: [
      { path: "/merchant/cards", label: "卡密列表", icon: KeyRound },
      { path: "/merchant/cards/import", label: "导入卡密", icon: KeyRound },
    ],
  },
  {
    key: "presale", label: "预售管理", icon: Clock,
    items: [
      { path: "/merchant/presale", label: "预售列表", icon: Clock },
      { path: "/merchant/presale/new", label: "创建预售", icon: Clock },
    ],
  },
  {
    key: "orders", label: "订单管理", icon: ShoppingCart,
    items: [
      { path: "/merchant/orders", label: "订单列表", icon: ShoppingCart },
      { path: "/merchant/orders/after-sale", label: "售后处理", icon: ShoppingCart },
    ],
  },
  {
    key: "finance", label: "财务管理", icon: Wallet,
    items: [
      { path: "/merchant/finance", label: "钱包余额", icon: Wallet },
      { path: "/merchant/finance/income", label: "收入明细", icon: Receipt },
      { path: "/merchant/finance/withdraw", label: "提现申请", icon: Banknote },
      { path: "/merchant/finance/withdraw/records", label: "提现记录", icon: Banknote },
    ],
  },
  {
    key: "store", label: "店铺管理", icon: Store,
    items: [
      { path: "/merchant/store", label: "店铺设置", icon: Store },
      { path: "/merchant/store/decorate", label: "店铺装修", icon: Palette },
      { path: "/merchant/store/path", label: "子路径", icon: Link2 },
    ],
  },
  {
    key: "stats", label: "数据统计", icon: BarChart3,
    items: [
      { path: "/merchant/stats/sales", label: "销售统计", icon: TrendingUp },
      { path: "/merchant/stats/traffic", label: "流量统计", icon: BarChart3 },
    ],
  },
  {
    key: "account", label: "账户安全", icon: User,
    items: [
      { path: "/merchant/account", label: "基本信息", icon: User },
      { path: "/merchant/account/security", label: "安全设置", icon: ShieldCheck },
      { path: "/merchant/account/api", label: "API 密钥", icon: Terminal },
    ],
  },
];
