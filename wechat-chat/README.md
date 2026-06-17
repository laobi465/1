# 仿微信H5实时聊天系统 v1.0.0

一个基于 PHP + MySQL 的仿微信H5实时聊天系统，支持群聊、私聊、文件消息、后台管理等功能。

## 功能特性

### 前台用户功能
- 🎨 仿微信精美UI，响应式设计
- 👥 创建/加入/退出群聊
- 💬 实时文字消息聊天（轮询推送）
- 🖼️ 图片消息发送和展示
- 📎 文件消息上传和下载
- 😊 Emoji表情支持
- 🔍 群聊搜索功能
- 👤 用户注册/登录/个人中心
- 🔐 密码登录+显示密码开关
- 👑 私密群聊(需密码进入)

### 后台管理功能
- 📊 仪表盘统计信息
- 👥 用户管理（增删改查、禁用、设置管理员）
- 💬 群聊管理（创建、编辑、删除）
- ✉️ 消息管理（查看、搜索、删除）
- ⚙️ 系统设置（名称、注册开关、上传设置等）
- 🔐 管理员账号/密码修改
- 🗄️ 数据库管理（备份、导入、清空、重置）
- 🔄 系统升级（在线检查更新 + 本地上传升级包）

## 环境要求

- PHP 7.4 或更高版本
- MySQL 5.7 或更高版本
- 必要扩展: PDO, pdo_mysql, mbstring, json, fileinfo, zip, gd
- 目录写权限: uploads/, backup/, cache/, 根目录(安装时)

## 快速部署

1. 将 `wechat-chat.zip` 解压到宝塔网站根目录
2. 配置PHP版本为7.4+，安装必要扩展
3. 创建一个MySQL数据库
4. 访问网站域名，系统会自动跳转到安装向导
5. 按照安装向导步骤填写数据库信息和管理员账号
6. 安装完成后即可使用

## 访问地址

- 前台首页: http://你的域名/index.php
- 用户登录: http://你的域名/login.php
- 管理后台: http://你的域名/admin/
- 重新安装: http://你的域名/install/ (需要先删除 install/install.lock)

## 文件结构

```
wechat-chat/
├── index.php              # 首页(聊天主界面)
├── login.php              # 登录页
├── register.php           # 注册页
├── profile.php            # 个人中心
├── bootstrap.php          # 核心引导文件
├── config.sample.php      # 配置文件示例
│   (安装时自动生成 config.php)
├── admin/                 # 管理后台
│   ├── login.php          # 管理员登录
│   ├── index.php          # 仪表盘
│   ├── users.php          # 用户管理
│   ├── rooms.php          # 群聊管理
│   ├── messages.php       # 消息管理
│   ├── settings.php       # 系统设置
│   ├── admin_account.php  # 管理员账号
│   ├── database.php       # 数据库管理
│   ├── upgrade.php        # 系统升级
│   ├── _layout.php        # 后台布局
│   └── logout.php         # 退出登录
├── api/                   # API接口
│   ├── room.php           # 房间相关API
│   └── message.php        # 消息相关API
├── includes/              # 核心类库
│   ├── Database.php       # 数据库操作类
│   ├── Auth.php           # 认证类
│   ├── Chat.php           # 聊天业务类
│   ├── Config.php         # 配置管理类
│   └── Functions.php      # 通用工具函数
├── install/               # 安装目录
│   ├── index.php          # 安装向导
│   ├── install.sql        # 数据库结构
│   └── upgrade_package_sample/  # 升级包示例
├── assets/                # 静态资源
│   ├── css/style.css      # 样式文件
│   ├── js/                # JavaScript
│   └── img/               # 图片
├── uploads/               # 用户上传文件
├── backup/                # 数据库备份
└── cache/                 # 升级/缓存目录
```

## 制作升级包

参考 `install/upgrade_package_sample/` 目录，结构如下:

```
upgrade_package.zip
├── version.json          # 版本信息 (必需)
├── update.sql            # 需要执行的SQL (可选)
├── index.php             # 要替换的文件 (与站点结构一致)
├── includes/             # 要替换的目录
│   └── ...
└── admin/                # 要替换的后台文件
    └── ...
```

### version.json 格式

```json
{
  "version": "v1.0.1",
  "date": "2026-06-18",
  "changelog": "1. 修复XX问题\n2. 新增XX功能"
}
```

### 升级步骤

1. 登录后台 → 系统升级
2. 上传本地 .zip 升级包
3. 点击"执行升级"按钮完成升级

## 系统优化说明

本系统已进行以下优化:

- ✅ 使用 PDO 预处理语句防止SQL注入
- ✅ 所有用户输出使用 htmlspecialchars 转义防止XSS
- ✅ 文件上传做了类型/大小校验，禁止执行权限
- ✅ 会话管理采用PHP原生Session机制
- ✅ 密码使用 password_hash/password_verify 强加密
- ✅ 目录结构清晰，分离核心代码与用户数据
- ✅ 安装完成后自动生成 install.lock 防止重复安装
- ✅ 所有API接口做了权限校验
- ✅ 后台所有危险操作均有二次确认

## 常见问题

### Q: 如何重新安装?
A: 删除 `install/install.lock` 文件即可重新进入安装向导。

### Q: 忘记管理员密码怎么办?
A: 修改数据库 `wc_users` 表中对应管理员记录的 password 字段，使用 `password_hash('新密码', PASSWORD_DEFAULT)` 生成。

### Q: 聊天消息如何实时推送?
A: 当前版本采用前端 JS 轮询方式 (默认2秒一次) 拉取新消息，适用于中小规模场景。

### Q: 如何修改系统名称?
A: 登录后台 → 系统设置 → 修改"系统名称"。

## 版本历史

- v1.0.0 (2026-06-18): 初始版本，完整聊天功能及后台管理

## 技术栈

- 后端: PHP 7.4+ / PDO
- 前端: HTML5 / CSS3 / 原生 JavaScript
- 数据库: MySQL 5.7+
- 架构: 前后端一体，API分层
