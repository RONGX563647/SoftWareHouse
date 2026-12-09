# AI 软件工厂（SoftFactory）

Next.js 16 全栈 Monorepo 项目框架。

## 技术栈

- Next.js 16 App Router + React 19
- Tailwind CSS v4 + shadcn/ui（配置已初始化）
- Prisma 6 + PostgreSQL 17（唯一外部基础设施依赖）
- Auth.js v5 Credentials（内置账号密码，JWT 会话）
- pg-boss（基于 PostgreSQL 的后台任务队列）
- 本地文件系统存储（无 MinIO/S3）
- PostgreSQL 全文检索 / pg_trgm（无 Meilisearch）
- Docker Compose（仅本地 PostgreSQL）

## 目录

```
apps/
  web/        Next.js 16 应用
  worker/     pg-boss 消费进程
  ci/         质量门禁脚本
packages/
  core/       领域逻辑（权限、状态机、本地存储适配器）
  contracts/  Zod 契约
  db/         Prisma schema、迁移、种子
  ai/         AI 网关/任务类型骨架
  ui/         共享 cn 工具
infra/        Compose、Dockerfile、Nginx、Postgres 初始化
scripts/      仓库脚本（env 同步等）
文档/         需求文档、原型图、技术文档（含阶段方案）
```

## 前置

- Node.js **24 LTS**（CI 基线；本地如为 22 仅用于脚手架验证，正式开发请升级）
- pnpm 10（`corepack prepare pnpm@10.34.9 --activate`）
- Docker Desktop（本地 PostgreSQL）

## 快速开始

```bash
# 1. 安装依赖
corepack prepare pnpm@10.34.9 --activate
pnpm install

# 2. 配置环境变量（Web/Worker 读取各自目录下的 env）
cp .env.example .env
pnpm env:sync

# 3. 启动本地 PostgreSQL（唯一外部依赖）
docker compose -f infra/docker-compose.dev.yml up -d

# 4. 迁移 + 种子
pnpm db:migrate
pnpm db:seed

# 5. 启动 Web
pnpm --filter @softfactory/web dev
# http://localhost:3000

# 6. 启动 Worker（可选）
pnpm --filter @softfactory/worker dev
```

演示账号：`demo@example.com / demo123`。

## 常用命令

```bash
pnpm build            # 全仓构建
pnpm lint             # 全仓 lint
pnpm typecheck        # 全仓类型检查
pnpm test             # 全仓测试
pnpm db:generate      # Prisma Client
pnpm db:migrate       # 开发迁移
pnpm db:seed          # 种子数据
```

## 当前状态

- 框架、工程配置、数据库 schema、页面骨架、Worker 骨架、本地 Compose 已就绪。
- 内置账号密码登录已接入；`proxy.ts` 保护业务路由。
- 本地文件存储在 `packages/core`，默认目录 `.data/uploads`。
- 后台任务使用 pg-boss，不再依赖 Redis。
- 业务模块按 [技术文档/阶段方案](./文档/技术文档/阶段方案/README.md) 逐步实现。

## 文档

- [技术文档导航](./文档/技术文档/README.md)
- [阶段方案](./文档/技术文档/阶段方案/README.md)
- [需求文档](./文档/需求文档/)
- [原型图](./文档/原型图/)
