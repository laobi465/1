# 卡策云商 CardHub — Docker 部署安装教程

> 企业级数字商品发卡平台 · 商户入驻 / 自动发卡 / 预售 / 双轨提现 / 易支付对接
>
> 本文档面向运维人员与开发者,详细介绍如何使用 Docker 在 Linux / macOS / Windows 环境下快速部署「卡策云商 CardHub」。

---

## 一、环境要求

| 组件 | 最低版本 | 推荐版本 | 说明 |
|------|---------|---------|------|
| Docker Engine | 20.10+ | 24.0+ | 容器运行时 |
| Docker Compose | v2.0+ | v2.24+ | 编排工具(现已内置为 `docker compose` 子命令) |
| 系统内存 | 512 MB | 1 GB+ | 构建阶段峰值约 800 MB |
| 磁盘空间 | 200 MB | 500 MB+ | 含镜像与构建缓存 |
| 操作系统 | Linux / macOS / Windows | Linux x86_64 | 生产环境推荐 Ubuntu 22.04 / Debian 12 |
| 端口占用 | 8080 | — | 可在 `docker-compose.yml` 自定义 |

### 1.1 检测环境

```bash
# 验证 Docker
docker --version
# 期望输出: Docker version 24.x.x 或更高

# 验证 Compose(注意是空格不是连字符)
docker compose version
# 期望输出: Docker Compose version v2.24.x
```

若未安装 Docker,请参考官方安装指南:

- **Linux(一键脚本)**: `curl -fsSL https://get.docker.com | sh`
- **Linux(手动)**: https://docs.docker.com/engine/install/
- **macOS / Windows**: 安装 [Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

## 二、获取源码

### 方式 A:从 GitHub 克隆(推荐)

```bash
git clone https://github.com/laobi465/1.git cardhub
cd cardhub
```

### 方式 B:下载发行版压缩包

前往 [Releases 页面](https://github.com/laobi465/1/releases),下载最新 `Source code (zip)`,解压后进入目录。

---

## 三、部署文件说明

仓库根目录包含以下 Docker 相关文件:

| 文件 | 作用 |
|------|------|
| `Dockerfile` | 多阶段构建:Node 20 编译 → Nginx 1.27 运行 |
| `docker-compose.yml` | 编排配置,定义端口、健康检查、网络 |
| `nginx.conf` | Nginx 配置,支持 SPA history 路由回退、gzip、静态资源缓存 |
| `.dockerignore` | 构建上下文排除清单,加速构建 |

---

## 四、快速启动(推荐)

在项目根目录执行:

```bash
docker compose up -d --build
```

**首次构建耗时约 2–5 分钟**(下载基础镜像 + npm install + vite build),后续构建会命中缓存,通常 30 秒内完成。

启动成功后访问:

```
http://localhost:8080
```

查看运行状态:

```bash
docker compose ps
# 期望 STATUS 列显示: Up (healthy)
```

查看实时日志:

```bash
docker compose logs -f cardhub
```

---

## 五、验证部署

### 5.1 健康检查

```bash
curl -I http://localhost:8080
# 期望返回 HTTP/1.1 200 OK
```

### 5.2 功能验证清单

| 路径 | 说明 |
|------|------|
| `http://localhost:8080/` | 官网首页(Hero + 商家排名 + 热销) |
| `http://localhost:8080/rankings` | 商家售出排行榜 |
| `http://localhost:8080/shop/acme-digital` | 示例商户店铺 |
| `http://localhost:8080/login` | 登录页(用户/商户/管理员统一入口) |
| `http://localhost:8080/merchant/dashboard` | 商户后台(需登录) |
| `http://localhost:8080/admin/dashboard` | 管理员后台(113 项功能) |

### 5.3 默认账号

首次访问时系统自动注入种子数据,可用以下账号登录:

| 角色 | 账号 | 密码 | 入口 |
|------|------|------|------|
| 管理员 | `admin` | `admin123` | `/login` → 管理控制台 |
| 商户 | `acme` | `acme123` | `/login` → 商户后台 |
| 用户 | `user1` | `user123` | `/login` → 用户中心 |

> 安全提示:生产部署后请立即在「管理员后台 → 系统 → 账户管理」修改默认密码。

---

## 六、常用运维命令

```bash
# 启动(后台)
docker compose up -d --build

# 停止(保留容器与数据)
docker compose stop

# 启动已停止的容器
docker compose start

# 重启
docker compose restart

# 停止并删除容器(镜像保留)
docker compose down

# 停止并删除容器 + 镜像(彻底清理)
docker compose down --rmi local

# 查看实时日志
docker compose logs -f cardhub

# 进入容器排查
docker compose exec cardhub sh

# 重新构建(代码更新后)
docker compose up -d --build
```

---

## 七、自定义配置

### 7.1 修改端口

编辑 `docker-compose.yml`:

```yaml
ports:
  - "3000:80"    # 将宿主机端口从 8080 改为 3000
```

重启生效:`docker compose up -d`

### 7.2 配置 HTTPS / 反向代理

生产环境建议在前面再加一层 Nginx 或 Caddy 做 TLS 终止。示例 Caddy 配置:

```
cardhub.example.com {
    reverse_proxy localhost:8080
}
```

或使用 Nginx:

```nginx
server {
    listen 443 ssl http2;
    server_name cardhub.example.com;

    ssl_certificate     /etc/ssl/cardhub.crt;
    ssl_certificate_key /etc/ssl/cardhub.key;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 7.3 配置易支付

登录管理员后台 → **系统** → **易支付配置**,填写:

- `pid`:商户 ID(易支付后台获取)
- `key`:商户密钥
- `gateway`:易支付网关地址,如 `https://pay.your-epay.com/submit.php`
- `notifyUrl`:异步回调地址,如 `https://cardhub.example.com/api/pay/notify`
- `returnUrl`:同步跳转地址,如 `https://cardhub.example.com/pay/return`

---

## 八、版本更新检查(内置)

系统内置 **GitHub 自动版本检查** 机制,无需手动操作:

- **轮询频率**:应用启动后每 **1 分钟** 自动拉取一次 GitHub 仓库 `laobi465/1` 的 `trae/agent-bgekew` 分支最新提交
- **展示位置**:管理员后台 / 商户后台顶部栏右侧(版本号 + 下拉箭头)
- **更新提示**:当 GitHub 有新提交时,版本号变为金色高亮并显示红点,展开面板显示:
  - 当前版本号与构建时间
  - 最新提交 SHA、提交信息、作者、时间
  - **「立即更新并自动重启」** 按钮
- **更新流程**:点击按钮后,系统会:
  1. 若配置了 `VITE_UPDATE_WEBHOOK` 环境变量,先调用该 webhook 触发服务端 `git pull && docker compose up -d --build`
  2. 更新本地基线 SHA
  3. 自动重新加载页面以应用最新资源

### 8.1 配置服务端自动更新(可选)

若希望「立即更新」按钮能真正触发服务端更新,在 `docker-compose.yml` 中添加 webhook:

```yaml
services:
  cardhub:
    environment:
      VITE_UPDATE_WEBHOOK: "http://your-server:9000/update"
```

并在服务器上运行一个简单的 webhook 接收器(示例):

```bash
# 安装 webhook 工具
apt install webhook

# /etc/webhook.conf
[
  {
    "id": "update",
    "execute-command": "/opt/cardhub/update.sh",
    "command-working-directory": "/opt/cardhub"
  }
]

# /opt/cardhub/update.sh
#!/bin/bash
cd /opt/cardhub
git pull origin trae/agent-bgekew
docker compose up -d --build
```

未配置 webhook 时,「立即更新」按钮会标记为最新版本并重新加载页面(适用于服务端已通过其他方式完成更新的场景)。

---

## 九、数据持久化说明

本项目为**纯前端 SPA + localStorage 模拟服务层**,数据存储在浏览器本地,容器本身无状态。

- **升级镜像不会丢失数据**(数据在用户浏览器,不在容器内)
- **切换浏览器/设备会重新生成种子数据**
- 若需接入真实后端,服务层接口签名已与 REST 规范对齐,替换 `src/services/*` 为真实 API 调用即可

---

## 十、构建产物说明

构建后 `dist/` 目录结构:

```
dist/
├── index.html              # 入口 HTML
├── assets/
│   ├── index-xxxx.js       # 主 JS(含路由、组件、业务逻辑)
│   ├── index-xxxx.css      # Tailwind 样式
│   └── *.svg / *.woff2     # 字体与图标
└── favicon.svg             # 站点图标
```

镜像构建产物会自动拷贝到 Nginx 容器的 `/usr/share/nginx/html`。

---

## 十一、故障排查

### 11.1 构建失败:`npm ci` 报错找不到 package-lock.json

**原因**:仓库未提交 lock 文件。

**解决**:Dockerfile 已做兼容,会自动回退到 `npm install`。若仍失败,本地执行 `npm install` 生成 lock 文件后重新提交。

### 11.2 容器启动后访问 502 / 连接被拒绝

```bash
# 检查容器状态
docker compose ps

# 检查容器日志
docker compose logs cardhub

# 检查端口是否被占用
ss -tlnp | grep 8080
```

若端口冲突,修改 `docker-compose.yml` 的端口映射。

### 11.3 页面空白 / 路由 404(访问 /admin 等前端路由报 404)

**原因**:这是 SPA(单页应用)history 路由的经典问题。前端路由 `/admin`、`/merchant/dashboard`、`/shop/xxx` 在服务器上并不存在对应的物理文件,如果 Web 服务器未配置回退规则,会直接返回 404。

**判断 404 来源**:
- 若页面显示「404 页面未找到」(带卡策云商品牌样式的页面)→ 这是 React 客户端路由的 NotFound 页面,说明 SPA 已加载,但路由没匹配(通常不影响使用)
- 若页面显示「404 Not Found / nginx」(服务器默认 404 页)→ **这是服务器配置问题,必须修复**,否则无法访问任何前端路由

**解决(Docker 部署)**:本仓库 `nginx.conf` 已正确配置 `try_files $uri $uri/ /index.html;`,Docker 部署不会出现此问题。若仍出现,确认重新构建了镜像:
```bash
docker compose down
docker compose up -d --build
```

**解决(手动 Nginx 部署)**:在 nginx server 块中添加:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```
完整配置参考本仓库 `nginx.conf`。

**解决(Apache 部署)**:将仓库 `public/.htaccess` 文件复制到网站根目录,确保 Apache 开启了 `mod_rewrite` 模块:
```bash
a2enmod rewrite
systemctl restart apache2
```

**解决(Caddy 部署)**:在 Caddyfile 中使用 `try_files`:
```
cardhub.example.com {
    root * /var/www/cardhub
    try_files {path} /index.html
    file_server
}
```

**解决(宝塔面板)**:网站设置 → 伪静态 → 选择「空白规则」→ 填入:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

**验证修复**:修复后,直接访问 `http://你的服务器/admin` 应能看到登录页或管理后台,而非 404。

### 11.4 构建缓慢

```bash
# 清理构建缓存重新构建
docker compose build --no-cache

# 清理所有未使用的镜像
docker image prune -a
```

### 11.5 内存不足(OOM)

构建阶段 Node 内存峰值较高,1GB 以下机器可能被 OOM Killer 杀掉进程。解决:

```bash
# 临时增加 swap
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

---

## 十二、升级流程

```bash
# 1. 拉取最新代码
git pull origin trae/agent-bgekew

# 2. 重新构建并启动
docker compose up -d --build

# 3. 验证
docker compose ps
curl -I http://localhost:8080
```

升级过程会有 5–10 秒服务中断。如需零停机,建议部署双实例 + 负载均衡。

> 提示:管理员后台内置 GitHub 版本检查器(每 1 分钟轮询),有新提交时顶部栏版本号会高亮提示,点击「立即更新并自动重启」可一键应用(详见第八章)。

---

## 十三、生产部署清单

- [ ] 修改默认管理员/商户密码
- [ ] 配置 HTTPS(参考 7.2)
- [ ] 配置易支付真实参数(参考 7.3)
- [ ] 设置服务器防火墙仅放行 80/443
- [ ] 配置日志轮转(`docker compose logs` 默认无上限)
- [ ] 设置定时备份(若后续接入数据库)
- [ ] 监控容器健康状态(推荐 Prometheus + Grafana)
- [ ] 设置 `restart: unless-stopped`(本编排已配置)
- [ ] 可选:配置 `VITE_UPDATE_WEBHOOK` 启用一键自动更新(参考 8.1)

---

## 十四、相关链接

- **GitHub 仓库**: https://github.com/laobi465/1
- **问题反馈**: https://github.com/laobi465/1/issues
- **Docker 官方文档**: https://docs.docker.com/
- **Nginx 配置参考**: https://nginx.org/en/docs/

---

**卡策云商 CardHub** · 企业级数字商品发卡平台 · MIT License
