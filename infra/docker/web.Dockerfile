FROM node:26-bookworm-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
# Prisma 的查询引擎依赖 openssl 3；slim 镜像默认没有，缺失时会回退到
# openssl-1.1.x 引擎并可能运行时失败。
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl \
 && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json
COPY apps/ci/package.json apps/ci/package.json
COPY packages/core/package.json packages/core/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/ai/package.json packages/ai/package.json
COPY packages/ui/package.json packages/ui/package.json
# 根 package.json 的 postinstall 会执行 `prisma generate`，而 schema 还没复制进来。
# 依赖层先跳过 postinstall，等源码 COPY 完再单独 generate（见 builder 阶段）。
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM deps AS builder
COPY . .
# 补齐 install 跳过的原生构建与 Prisma Client 生成。
RUN pnpm --filter @softfactory/db generate
RUN pnpm --filter @softfactory/web build

FROM node:26-bookworm-slim AS runner
ENV NODE_ENV=production
WORKDIR /app
RUN groupadd --system --gid 1001 nodejs && useradd --system --uid 1001 nextjs
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public
USER nextjs
EXPOSE 3000
ENV PORT=3000
CMD ["node", "apps/web/server.js"]
