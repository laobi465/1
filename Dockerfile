# ---------- 构建阶段 ----------
FROM node:20-alpine AS builder

WORKDIR /app

# 利用 Docker 层缓存:先拷依赖清单
COPY package.json package-lock.json* ./

# 安装依赖(使用 npm ci 保证可重复构建;若无 lock 文件则回退到 npm install)
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# 拷贝源码并构建生产产物
COPY . .

RUN npm run build

# ---------- 运行阶段 ----------
FROM nginx:1.27-alpine

LABEL maintainer="CardHub <laobi465@github>"
LABEL org.opencontainers.image.title="卡策云商 CardHub"
LABEL org.opencontainers.image.description="企业级数字商品发卡平台 - 商户入驻 / 自动发卡 / 预售 / 双轨提现 / 易支付对接"
LABEL org.opencontainers.image.source="https://github.com/laobi465/1"

# 替换默认 nginx 配置(支持 SPA history 路由回退到 index.html)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 拷贝构建产物到 nginx 静态目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
