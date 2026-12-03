# 阶段 1：用 Node 编译前端静态文件
FROM m.daocloud.io/docker.io/library/node:22-alpine AS builder
WORKDIR /app
ENV NODE_OPTIONS="--max-old-space-size=1024"

RUN npm config set registry https://registry.npmmirror.com && npm install -g pnpm
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

# 阶段 2：用轻量 Nginx 托管成品静态文件
FROM m.daocloud.io/docker.io/library/nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80p