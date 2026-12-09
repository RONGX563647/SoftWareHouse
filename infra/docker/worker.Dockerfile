FROM node:24-bookworm-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
# Prisma 查询引擎依赖 openssl 3；slim 镜像默认没有。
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
# 依赖层先跳过 postinstall，等源码 COPY 完再单独 generate（见 runner 阶段）。
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM deps AS runner
COPY . .
RUN pnpm --filter @softfactory/db generate
USER node
CMD ["pnpm", "--filter", "@softfactory/worker", "start"]
