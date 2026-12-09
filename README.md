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

演示账号（`pnpm db:seed` 生成，组织：AI 软件工厂）：

| 账号                       | 密码            | 组织角色                       | 项目角色   |
| -------------------------- | --------------- | ------------------------------ | ---------- |
| `owner@softfactory.dev`    | `Owner12345`    | 所有者                         | 项目负责人 |
| `admin@softfactory.dev`    | `Admin12345`    | 管理员                         | 项目经理   |
| `dev@softfactory.dev`      | `Dev1234567`    | 成员                           | 开发者     |
| `qa@softfactory.dev`       | `Qa1234567`     | 成员                           | 测试       |
| `viewer@softfactory.dev`   | `Viewer12345`   | 成员                           | 只读       |
| `disabled@softfactory.dev` | `Disabled12345` | 成员（已禁用，用于验证禁用态） | —          |

登录与权限说明：

- 登录页 `/login`：账号密码 + 记住我（只存账号，30 天）+ 忘记密码指引；SSO 按钮由 `SSO_PROVIDERS` 控制，默认不渲染。
- 路由保护在 `apps/web/src/proxy.ts`：未登录跳 `/login?returnTo=...`，`returnTo` 只接受同源相对路径。
- 权限判定唯一入口是 `packages/core/src/permissions`（组织角色 × 项目角色 × 动作，表驱动）。
- `/settings` 仅所有者/管理员可见，含成员管理、角色权限矩阵、审计日志三个页签；权限不足返回 404。
- 登录成功/失败/限流/退出、成员与权限变更均写入 `audit_log`，不记录密码。
- 登录失败限流：单账号 5 次 / 15 分钟，单 IP 20 次 / 15 分钟。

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
- 登录页与账号权限体系已实现：scrypt 校验、登录限流、审计日志、tokenVersion 强制下线、`proxy.ts` 路由保护、成员管理、角色权限矩阵。
- shadcn/ui 已初始化到 `apps/web/src/components/ui`（radix-ui 1.8.4）。
- 本地文件存储在 `packages/core`，默认目录 `.data/uploads`。
- 后台任务使用 pg-boss，不再依赖 Redis。
- 业务模块按 [技术文档/阶段方案](./文档/技术文档/阶段方案/README.md) 逐步实现。

## 文档

- [技术文档导航](./文档/技术文档/README.md)
- [阶段方案](./文档/技术文档/阶段方案/README.md)
- [需求文档](./文档/需求文档/)
- [原型图](./文档/原型图/)
