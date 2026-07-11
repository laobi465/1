## 1. 架构设计

本项目为前端主导的可运营发卡系统,采用「React SPA + 本地 Mock 数据层(模拟后端)+ 易支付对接接口」架构。所有数据通过 localStorage 持久化的 Mock 服务层模拟真实后端行为(含商户/商品/订单/卡密/提现/支付配置等),易支付对接模块按真实协议(签名/回调/跳转)实现,可在替换为真实后端时直接对接。

```mermaid
flowchart TD
    subgraph Frontend["前端层 React SPA"]
        A1["官网首页"]
        A2["商家店铺 /shop/:code"]
        A3["用户中心"]
        A4["商户后台"]
        A5["管理员后台 113 项"]
        A6["支付/订单查询"]
    end
    subgraph Service["服务层 mockService localStorage"]
        B1["authService 认证"]
        B2["merchantService 商户"]
        B3["productService 商品"]
        B4["cardService 卡密"]
        B5["orderService 订单"]
        B6["financeService 财务提现"]
        B7["adminService 平台管理"]
        B8["contentService 内容"]
    end
    subgraph Pay["支付层 易支付对接"]
        C1["YiPay 签名 MD5"]
        C2["下单跳转"]
        C3["异步回调 notify"]
        C4["同步跳转 return"]
    end
    subgraph Store["状态层 Zustand"]
        D1["authStore 登录态"]
        D2["merchantStore 当前商户"]
        D3["cartStore 购物"]
        D4["uiStore UI 状态"]
    end
    Frontend --> Service
    Frontend --> Store
    Service --> Pay
    Store --> Service
```

## 2. 技术说明

- **前端框架**:React@18 + TypeScript + Vite@6
- **初始化工具**:vite(已存在配置,复用)
- **样式**:Tailwind CSS@3 + CSS 变量(企业级设计 token)
- **路由**:React Router@7(数据路由 / BrowserRouter)
- **状态管理**:Zustand@5(auth/merchant/cart/ui 四个 store)
- **图标**:lucide-react(线性图标,严禁 emoji)
- **工具**:clsx + tailwind-merge(cn 函数)
- **后端**:无真实后端,使用 `src/services/*` 的 Mock 服务层 + localStorage 持久化,模拟 REST 行为;接口签名与真实后端一致,便于切换
- **数据库**:localStorage(键 `cardhub:*`),内置种子数据(商户/商品/订单/卡密/管理员)
- **支付**:易支付协议实现 `src/services/yipay.ts`(MD5 签名、跳转参数、回调验签、模拟支付完成)

## 3. 路由定义

### 3.1 公共/官网

| 路由 | 用途 |
|-------|---------|
| `/` | 官网首页(Hero、排名、分类、推荐商户、特性、入驻引导) |
| `/rankings` | 商家售出排名完整榜 |
| `/categories` | 全平台商品分类与商户 |
| `/docs/:slug` | 帮助文档/单页 |
| `/login` | 登录 |
| `/register` | 注册 |
| `/forgot` | 找回密码 |
| `/onboarding` | 商户入驻申请 |
| `/query` | 订单查询(订单号+邮箱) |
| `/pay/:orderId` | 易支付收银台(跳转/模拟支付) |
| `/pay/return` | 支付同步返回页 |
| `/pay/notify` | 支付异步回调处理(模拟) |

### 3.2 商家店铺(路径生成)

| 路由 | 用途 |
|-------|---------|
| `/shop/:merchantCode` | 商家店铺首页(商品列表/预售/公告) |
| `/shop/:merchantCode/product/:productId` | 商品详情与购买 |
| `/shop/:merchantCode/category/:categoryId` | 分类筛选 |
| `/shop/:merchantCode/presale` | 预售专区 |
| `/shop/:merchantCode/reviews` | 店铺评价 |

### 3.3 用户中心

| 路由 | 用途 |
|-------|---------|
| `/user` | 用户中心首页 |
| `/user/orders` | 购买记录 |
| `/user/orders/:orderId` | 订单详情/卡密 |
| `/user/favorites` | 收藏夹 |
| `/user/messages` | 消息中心 |
| `/user/profile` | 个人资料 |

### 3.4 商户后台

| 路由 | 用途 |
|-------|---------|
| `/merchant` | 工作台 |
| `/merchant/products` | 商品列表 |
| `/merchant/products/new` | 新增商品 |
| `/merchant/products/:id/edit` | 编辑商品 |
| `/merchant/categories` | 商品分类 |
| `/merchant/cards` | 卡密库存 |
| `/merchant/cards/import` | 导入卡密 |
| `/merchant/presale` | 预售管理 |
| `/merchant/presale/new` | 创建预售 |
| `/merchant/orders` | 订单列表 |
| `/merchant/orders/:id` | 订单详情 |
| `/merchant/orders/after-sale` | 售后处理 |
| `/merchant/finance` | 钱包余额 |
| `/merchant/finance/income` | 收入明细 |
| `/merchant/finance/withdraw` | 提现申请 |
| `/merchant/finance/withdraw/records` | 提现记录 |
| `/merchant/store` | 店铺设置 |
| `/merchant/store/decorate` | 店铺装修 |
| `/merchant/store/path` | 子路径设置 |
| `/merchant/stats/sales` | 销售统计 |
| `/merchant/stats/traffic` | 流量统计 |
| `/merchant/account` | 基本信息 |
| `/merchant/account/security` | 安全设置 |
| `/merchant/account/api` | API 密钥 |

### 3.5 管理员后台(113 项,按 17 模块)

| 路由 | 用途 | 模块 |
|-------|---------|------|
| `/admin` | 数据概览 | 工作台 |
| `/admin/todo` | 待办事项 | 工作台 |
| `/admin/shortcuts` | 快捷入口 | 工作台 |
| `/admin/notice` | 系统公告 | 工作台 |
| `/admin/users` | 用户列表 | 用户管理 |
| `/admin/users/:id` | 用户详情 | 用户管理 |
| `/admin/users/new` | 新增用户 | 用户管理 |
| `/admin/users/ban` | 封禁/解封 | 用户管理 |
| `/admin/users/balance` | 余额调整 | 用户管理 |
| `/admin/users/verify` | 实名审核 | 用户管理 |
| `/admin/users/tags` | 用户标签 | 用户管理 |
| `/admin/users/level` | 用户等级 | 用户管理 |
| `/admin/merchants` | 商户列表 | 商户管理 |
| `/admin/merchants/audit` | 入驻审核 | 商户管理 |
| `/admin/merchants/:id` | 商户详情 | 商户管理 |
| `/admin/merchants/ban` | 封禁/解封 | 商户管理 |
| `/admin/merchants/level` | 等级管理 | 商户管理 |
| `/admin/merchants/rate` | 费率设置 | 商户管理 |
| `/admin/merchants/deposit` | 保证金 | 商户管理 |
| `/admin/merchants/tags` | 商户标签 | 商户管理 |
| `/admin/merchants/type` | 商户类型 | 商户管理 |
| `/admin/products` | 商品列表 | 商品管理 |
| `/admin/products/audit` | 商品审核 | 商品管理 |
| `/admin/products/violation` | 违规下架 | 商品管理 |
| `/admin/products/categories` | 分类管理 | 商品管理 |
| `/admin/products/tags` | 商品标签 | 商品管理 |
| `/admin/products/reviews` | 商品评价 | 商品管理 |
| `/admin/products/stock` | 库存监控 | 商品管理 |
| `/admin/orders` | 订单列表 | 订单管理 |
| `/admin/orders/:id` | 订单详情 | 订单管理 |
| `/admin/orders/exception` | 异常处理 | 订单管理 |
| `/admin/orders/refund` | 退款管理 | 订单管理 |
| `/admin/orders/export` | 订单导出 | 订单管理 |
| `/admin/orders/mark` | 订单标记 | 订单管理 |
| `/admin/orders/batch` | 批量发货 | 订单管理 |
| `/admin/finance` | 财务总览 | 财务管理 |
| `/admin/finance/income` | 收入明细 | 财务管理 |
| `/admin/finance/fee` | 手续费 | 财务管理 |
| `/admin/finance/withdraw` | 提现管理 | 财务管理 |
| `/admin/finance/withdraw/auto` | 自动提现配置 | 财务管理 |
| `/admin/finance/flow` | 资金流水 | 财务管理 |
| `/admin/finance/statement` | 对账单 | 财务管理 |
| `/admin/finance/invoice` | 发票管理 | 财务管理 |
| `/admin/payment/yipay` | 易支付配置 | 支付管理 |
| `/admin/payment/channels` | 通道管理 | 支付管理 |
| `/admin/payment/logs` | 支付日志 | 支付管理 |
| `/admin/payment/callbacks` | 回调日志 | 支付管理 |
| `/admin/payment/refund` | 退款处理 | 支付管理 |
| `/admin/payment/stats` | 支付统计 | 支付管理 |
| `/admin/payment/test` | 支付测试 | 支付管理 |
| `/admin/risk/rules` | 风控规则 | 风控管理 |
| `/admin/risk/monitor` | 异常监控 | 风控管理 |
| `/admin/risk/blacklist` | 黑名单 | 风控管理 |
| `/admin/risk/anti-brush` | 防刷设置 | 风控管理 |
| `/admin/risk/ip` | IP 限制 | 风控管理 |
| `/admin/risk/device` | 设备指纹 | 风控管理 |
| `/admin/risk/logs` | 风控日志 | 风控管理 |
| `/admin/ranking/rules` | 排名规则 | 排行榜管理 |
| `/admin/ranking/refresh` | 数据刷新 | 排行榜管理 |
| `/admin/ranking/featured` | 推荐商户 | 排行榜管理 |
| `/admin/ranking/config` | 榜单配置 | 排行榜管理 |
| `/admin/ranking/home` | 首页推荐 | 排行榜管理 |
| `/admin/content/site` | 官网内容 | 内容管理 |
| `/admin/content/notice` | 公告管理 | 内容管理 |
| `/admin/content/docs` | 帮助文档 | 内容管理 |
| `/admin/content/banner` | 轮播图 | 内容管理 |
| `/admin/content/links` | 友情链接 | 内容管理 |
| `/admin/content/page` | 单页管理 | 内容管理 |
| `/admin/content/news` | 新闻资讯 | 内容管理 |
| `/admin/marketing/coupon` | 优惠券 | 营销管理 |
| `/admin/marketing/discount` | 满减活动 | 营销管理 |
| `/admin/marketing/promo` | 推广链接 | 营销管理 |
| `/admin/marketing/invite` | 邀请奖励 | 营销管理 |
| `/admin/marketing/seckill` | 限时秒杀 | 营销管理 |
| `/admin/marketing/group` | 拼团活动 | 营销管理 |
| `/admin/system/basic` | 基础设置 | 系统设置 |
| `/admin/system/info` | 平台信息 | 系统设置 |
| `/admin/system/agreement` | 注册协议 | 系统设置 |
| `/admin/system/email` | 邮件模板 | 系统设置 |
| `/admin/system/sms` | 短信模板 | 系统设置 |
| `/admin/system/upload` | 上传配置 | 系统设置 |
| `/admin/system/cache` | 缓存管理 | 系统设置 |
| `/admin/rbac/admins` | 管理员列表 | 权限管理 |
| `/admin/rbac/roles` | 角色管理 | 权限管理 |
| `/admin/rbac/permissions` | 权限分配 | 权限管理 |
| `/admin/rbac/logs` | 操作日志 | 权限管理 |
| `/admin/rbac/dept` | 部门管理 | 权限管理 |
| `/admin/logs/operation` | 操作日志 | 日志管理 |
| `/admin/logs/login` | 登录日志 | 日志管理 |
| `/admin/logs/system` | 系统日志 | 日志管理 |
| `/admin/logs/payment` | 支付日志 | 日志管理 |
| `/admin/logs/api` | API 日志 | 日志管理 |
| `/admin/logs/error` | 错误日志 | 日志管理 |
| `/admin/stats/trade` | 交易统计 | 统计分析 |
| `/admin/stats/user` | 用户统计 | 统计分析 |
| `/admin/stats/merchant` | 商户统计 | 统计分析 |
| `/admin/stats/product` | 商品统计 | 统计分析 |
| `/admin/stats/traffic` | 流量统计 | 统计分析 |
| `/admin/stats/region` | 地区分析 | 统计分析 |
| `/admin/stats/funnel` | 转化漏斗 | 统计分析 |
| `/admin/security/ssl` | SSL 证书 | 安全管理 |
| `/admin/security/firewall` | 防火墙 | 安全管理 |
| `/admin/security/backup` | 数据备份 | 安全管理 |
| `/admin/security/sensitive` | 敏感操作 | 安全管理 |
| `/admin/security/keys` | 密钥管理 | 安全管理 |
| `/admin/security/audit` | 安全审计 | 安全管理 |
| `/admin/dev/api-doc` | API 文档 | 开发者 |
| `/admin/dev/keys` | 接口密钥 | 开发者 |
| `/admin/dev/webhook` | Webhook | 开发者 |
| `/admin/dev/sandbox` | 沙箱测试 | 开发者 |
| `/admin/dev/sdk` | SDK 下载 | 开发者 |

## 4. API 定义(服务层接口)

Mock 服务层以 TypeScript 类实现,每个方法对应一个后端 REST 端点。核心接口签名如下:

```typescript
// 认证
authService.login(account: string, password: string): Promise<{ user: User; token: string }>
authService.register(payload: RegisterPayload): Promise<{ user: User; token: string }>
authService.logout(): void
authService.current(): User | null

// 商户
merchantService.list(filter?: MerchantFilter): Promise<Paged<Merchant>>
merchantService.getByCode(code: string): Promise<Merchant | null>
merchantService.applyOnboarding(payload: OnboardingPayload): Promise<Merchant>
merchantService.audit(id: string, pass: boolean, reason?: string): Promise<void>
merchantService.update(id: string, patch: Partial<Merchant>): Promise<Merchant>
merchantService.rankings(period: 'week'|'month'): Promise<MerchantRank[]>

// 商品
productService.list(filter?: ProductFilter): Promise<Paged<Product>>
productService.byMerchant(merchantId: string): Promise<Product[]>
productService.get(id: string): Promise<Product | null>
productService.create(payload: ProductPayload): Promise<Product>
productService.update(id: string, patch: Partial<Product>): Promise<Product>
productService.toggleShelf(id: string): Promise<void>
productService.audit(id: string, pass: boolean): Promise<void>

// 卡密
cardService.list(productId: string): Promise<CardSecret[]>
cardService.import(productId: string, raw: string[]): Promise<{ imported: number; duplicated: number }>
cardService.allocate(orderId: string, productId: string, qty: number): Promise<CardSecret[]>

// 订单
orderService.create(payload: CreateOrderPayload): Promise<Order>
orderService.payCallback(orderId: string, sign: string): Promise<Order>
orderService.get(id: string): Promise<Order | null>
orderService.query(orderNo: string, contact: string): Promise<Order | null>
orderService.byUser(userId: string): Promise<Order[]>
orderService.byMerchant(merchantId: string): Promise<Order[]>

// 财务/提现
financeService.wallet(merchantId: string): Promise<Wallet>
financeService.incomeList(merchantId: string, range?: DateRange): Promise<IncomeRecord[]>
financeService.requestWithdraw(merchantId: string, amount: number, channel: string): Promise<WithdrawRecord>
financeService.auditWithdraw(id: string, pass: boolean, reason?: string): Promise<void>
financeService.batchWithdraw(ids: string[]): Promise<void>

// 易支付
yipayService.buildPayment(order: Order): YiPayParams        // 生成跳转参数+签名
yipayService.verifyCallback(params: CallbackParams): boolean // 验签
yipayService.config(): YiPayConfig
yipayService.updateConfig(patch: Partial<YiPayConfig>): void

// 平台管理(管理员)
adminService.dashboard(): Promise<DashboardStats>
adminService.listUsers/merchants/products/orders(...) // 各资源 CRUD + 审核
adminService.config(): PlatformConfig
adminService.updateConfig(patch: Partial<PlatformConfig>): void
```

## 5. 服务端架构

无独立后端服务。服务层 `src/services/*` 在浏览器内运行,通过 localStorage 模拟数据库与异步接口。每个 service 单例导出,内部封装读写延迟(`await delay(150)`)模拟网络。生产切换真实后端时,只需将 service 实现替换为 fetch 调用,接口签名保持不变。

```mermaid
flowchart LR
    A["React 组件"] --> B["hooks useAuth/useMerchant 等"]
    B --> C["services authService/merchantService..."]
    C --> D["storage localStorage 封装"]
    D --> E["seed 初始种子数据"]
    C --> F["yipay 签名/回调模块"]
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    User ||--o{ Order : places
    User ||--o{ Favorite : has
    User ||--o{ Message : receives
    Merchant ||--o{ Product : owns
    Merchant ||--o{ Order : fulfills
    Merchant ||--o{ WithdrawRecord : requests
    Merchant ||--|| Wallet : has
    Product ||--o{ CardSecret : contains
    Product ||--o{ ProductReview : reviewed
    Product ||--o{ Presale : has
    Order ||--o{ OrderItem : contains
    Order ||--o{ CardSecret : delivers
    Order }o--|| PaymentLog : generates
    Admin ||--o{ OperationLog : performs
    Merchant ||--o{ IncomeRecord : earns
```

### 6.2 核心类型定义(TypeScript)

```typescript
type Role = 'visitor' | 'user' | 'merchant' | 'admin' | 'sub_admin'

interface User {
  id: string
  account: string          // 邮箱/手机
  password: string         // mock 明文(仅演示)
  nickname: string
  role: Role
  balance: number          // 钱包余额(买家)
  status: 'active' | 'banned'
  verified: boolean        // 实名
  level: number
  tags: string[]
  createdAt: number
}

interface Merchant {
  id: string
  userId: string
  code: string             // 店铺路径码 acme-digital
  name: string
  logo: string
  intro: string
  notice: string
  categories: Category[]
  type: 'personal' | 'enterprise'
  status: 'pending' | 'approved' | 'rejected' | 'banned'
  level: 1 | 2 | 3 | 4 | 5
  rate: number             // 抽佣费率 0.02
  deposit: number          // 保证金
  creditScore: number      // 信誉分
  totalSales: number       // 累计销量
  totalAmount: number      // 累计销售额
  rating: number           // 评分
  themeColor: string
  banner: string
  createdAt: number
}

interface Product {
  id: string
  merchantId: string
  name: string
  categoryId: string
  price: number
  originalPrice?: number
  stock: number            // 可售卡密数
  sold: number
  limit: number            // 单人限购
  description: string
  image: string
  delivery: 'auto' | 'manual'
  status: 'draft' | 'pending' | 'on_sale' | 'off_shelf' | 'rejected'
  isPresale: boolean
  sort: number
  createdAt: number
}

interface Presale {
  id: string
  productId: string
  startAt: number          // 开售时间
  endAt: number
  depositRate: number      // 定金比例 0.3 = 30%
  limit: number
  autoShip: boolean
  booked: number           // 已预定数
}

interface CardSecret {
  id: string
  productId: string
  content: string          // 卡密内容
  status: 'unsold' | 'sold' | 'locked'
  orderId?: string
  createdAt: number
  soldAt?: number
}

interface Order {
  id: string
  orderNo: string          // CH + 时间戳
  userId?: string
  merchantId: string
  items: OrderItem[]
  amount: number
  fee: number              // 平台手续费
  contact: string          // 买家邮箱/手机
  status: 'pending' | 'paid' | 'shipped' | 'closed' | 'refunded' | 'presale_pending'
  payChannel: 'yipay' | 'alipay' | 'wechat'
  payAt?: number
  shipAt?: number
  ip: string
  createdAt: number
}

interface OrderItem {
  productId: string
  name: string
  price: number
  qty: number
}

interface Wallet {
  merchantId: string
  available: number        // 可用
  frozen: number           // 冻结
  pending: number          // 待结算
  total: number            // 累计收入
}

interface WithdrawRecord {
  id: string
  merchantId: string
  amount: number
  channel: 'alipay' | 'wechat' | 'bank'
  account: string
  status: 'auto_pending' | 'manual_pending' | 'paid' | 'rejected'
  autoThreshold: number    // 免审额度
  voucher?: string
  createdAt: number
  paidAt?: number
}

interface IncomeRecord {
  id: string
  merchantId: string
  orderId: string
  amount: number
  fee: number
  type: 'sale' | 'refund' | 'withdraw'
  createdAt: number
}

interface Admin {
  id: string
  account: string
  password: string
  name: string
  role: 'super' | 'finance' | 'audit' | 'operation' | 'support'
  permissions: string[]
  lastLoginAt?: number
}

interface OperationLog {
  id: string
  adminId: string
  action: string
  target: string
  detail: string
  ip: string
  createdAt: number
}

interface YiPayConfig {
  pid: string
  key: string
  gateway: string          // 易支付网关
  notifyUrl: string
  returnUrl: string
  enabled: boolean
}

interface PlatformConfig {
  siteName: string
  siteUrl: string
  icp: string              // 备案号
  commission: number       // 默认抽佣
  autoWithdrawLimit: number // 自动提现免审额度
  depositRequired: boolean
  registerEnabled: boolean
}
```

### 6.3 易支付对接实现要点

`src/services/yipay.ts` 关键实现:

```typescript
// 1. 签名:参数按 key 升序拼接 + key 拼接后 MD5
function sign(params: Record<string, string>, key: string): string {
  const sorted = Object.keys(params).filter(k => params[k] !== '' && k !== 'sign' && k !== 'sign_type')
    .sort().map(k => `${k}=${params[k]}`).join('&')
  return md5(sorted + key)  // 使用 crypto-js 或内联 MD5
}

// 2. 下单跳转参数
buildPayment(order): YiPayParams {
  const params = {
    pid: config.pid,
    type: 'alipay',
    out_trade_no: order.orderNo,
    notify_url: config.notifyUrl,
    return_url: config.returnUrl,
    name: order.items[0].name,
    money: order.amount.toFixed(2),
    sign_type: 'MD5',
  }
  return { ...params, sign: sign(params, config.key) }
}

// 3. 回调验签:对易支付回调参数验签,通过则更新订单
verifyCallback(params): boolean {
  const expected = sign(params, config.key)
  return expected === params.sign
}
```

生产环境只需将 `gateway` 指向真实易支付网关,`notify_url`/`return_url` 指向后端回调地址即可完成真实对接;当前 Mock 环境在 `/pay/:orderId` 提供「模拟支付完成」按钮,直接触发回调逻辑完成闭环演示。

### 6.4 种子数据

`src/services/seed.ts` 内置:
- 1 个超管(`admin` / `admin123`)
- 1 个示例商户(`merchant` / `merchant123`,店铺码 `acme-digital`)
- 6 个示例商户(不同等级/类目,用于排名展示)
- 1 个示例买家(`user` / `user123`)
- 每商户 4-8 个商品 + 卡密库存
- 30+ 历史订单(用于排名/统计)
- 平台默认配置(易支付占位配置、抽佣 2%、自动提现免审额度 500)
