# 04 · 后端与 API

> 本文定义 Next.js 16 的服务端实现方式、Server Actions / Route Handlers 边界、API 规范与长任务接入。  
> 数据模型见 [05](./05-数据模型与存储.md)，认证见 [06](./06-认证权限与多租户.md)，AI 见 [07](./07-AI与Agent方案.md)。

---

## 1. 分层

```
app/                    路由、布局、RSC 数据获取
features/*/actions.ts   Server Actions：鉴权、校验、调用 core、失效缓存
app/api/*/route.ts      Route Handlers：流式、SSE、Webhook、外部 API、上传
packages/core           领域服务、状态机、权限、事务、领域事件
packages/db             Prisma schema、client、迁移
packages/ai             Provider、Prompt、RAG、工具、计量
```

**MUST**：

- 业务规则只写在 `packages/core`；Web 与 Worker 共用。
- `app/` 与 `route.ts` 不直接写 Prisma 查询（除极少量只读聚合）。
- 每个写操作经过：认证 → 权限 → Zod 校验 → core service → 审计 → 缓存失效。

---

## 2. Next.js 16 关键用法

| 能力 | 用法 | 约束 |
| --- | --- | --- |
| App Router | `(auth)`、`(app)` 路由组 | MUST |
| RSC | 页面直接调 core service | MUST |
| Server Actions | 表单与按钮变更 | MUST |
| Route Handlers | 流式、SSE、Webhook、外部 API | MUST |
| Cache Components | `cacheComponents: true` + `use cache` | SHOULD |
| `proxy.ts` | 登录跳转、租户、安全头 | MUST |
| 异步 API | `await params/searchParams/cookies/headers` | MUST |
| Node Runtime | Prisma/AI/文件处理 | MUST |
| Turbopack | dev/build 默认 | SHOULD |
| React Compiler | 可选开启 | MAY |
| `after()` | 审计/通知等非关键副作用 | SHOULD |
| `instrumentation.ts` | OpenTelemetry 初始化 | SHOULD |
| `output: 'standalone'` | Docker 运行 | MUST |
| `next lint` | 已移除，使用 ESLint | MUST |

### 2.1 next.config.ts

```ts
// apps/web/next.config.ts（必须按此结构初始化）
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  output: 'standalone',
  serverExternalPackages: ['@prisma/client'],
  typedRoutes: true,
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'minio', port: '9000' },
    ],
  },
}

export default nextConfig
```

**MUST**：`serverExternalPackages` 包含 Prisma；如引入 `sharp`、`bcrypt` 等原生模块，一并加入。

### 2.2 proxy.ts

```ts
// apps/web/proxy.ts（示例）
import { auth } from '@/server/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const loggedIn = !!req.auth
  const isAuthPage = req.nextUrl.pathname.startsWith('/login')

  if (!loggedIn && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }
  if (loggedIn && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
  }
  return NextResponse.next()
})
```

**MUST**：

- `proxy.ts` 只做轻量判断，不做 DB 查询。
- 租户解析写请求头，由 core 统一读取。
- 权限判断在 Server Action / Route Handler / core 内完成。

---

## 3. Server Actions

### 3.1 统一封装

**MUST**：所有 Action 通过 `next-safe-action`（或等价封装）统一处理：

- 认证：`auth()`。
- 权限：`can(actor, action, resource)`。
- 输入校验：Zod schema。
- 错误：结构化错误码，不泄露内部堆栈。
- 审计：关键操作写 `audit_log`。
- 缓存失效：`revalidatePath` / `revalidateTag`。
- 幂等：重复提交有保护（按钮禁用 + 服务端幂等键可选）。

```ts
// apps/web/src/server/action-client.ts（必须按此结构初始化）
import { createSafeActionClient } from 'next-safe-action'
import { auth } from './auth'
import { AppError } from '@softfactory/core'

export const action = createSafeActionClient({
  handleServerError(error) {
    if (error instanceof AppError) return error.toPublic()
    console.error(error)
    return { code: 'INTERNAL', message: '服务异常，请稍后重试' }
  },
}).use(async ({ next }) => {
  const session = await auth()
  if (!session) throw new AppError('AUTH_REQUIRED', '请先登录')
  return next({ ctx: { actor: session.user } })
})
```

### 3.2 Action 约定

```ts
// features/requirements/actions.ts（示例）
'use server'

import { z } from 'zod'
import { action } from '@/server/action-client'
import { transitionRequirement } from '@softfactory/core'
import { revalidatePath, revalidateTag } from 'next/cache'

export const transition = action
  .schema(z.object({
    id: z.string().uuid(),
    to: z.enum(['clarified', 'in_progress', 'accepting', 'accepted']),
  }))
  .action(async ({ parsedInput, ctx }) => {
    const result = await transitionRequirement(ctx.actor, parsedInput)
    revalidateTag(`requirement:${parsedInput.id}`)
    revalidatePath('/requirements')
    return result
  })
```

**MUST**：

- 不在 Action 中执行超过 5 秒的任务；长任务入队。
- 不在 Action 中直接调用模型；走 AI 服务/网关。
- 返回 `{ ok: true, data } | { ok: false, error }`。
- 批量操作限制条数（如 ≤100），超出分批。

### 3.3 错误码

| 前缀 | 含义 |
| --- | --- |
| `AUTH_*` | 未登录、会话过期、无权限 |
| `VALIDATION_*` | 字段校验失败 |
| `CONFLICT_*` | 状态冲突、并发修改、重复 |
| `NOT_FOUND_*` | 资源不存在或不可见 |
| `RATE_LIMIT` | 触发限流 |
| `UPSTREAM_*` | 外部服务/AI 失败 |
| `INTERNAL` | 未预期错误 |

---

## 4. Route Handlers

| 路径 | 用途 | 约束 |
| --- | --- | --- |
| `/api/auth/[...nextauth]` | Auth.js | MUST |
| `/api/chat` | AI 流式对话 | Node runtime；SSE |
| `/api/events` | 通知/日志 SSE | 鉴权、心跳、断线续传 |
| `/api/upload` | 预签名 URL | 校验类型/大小/权限 |
| `/api/webhooks/[provider]` | Git/CI 回调 | 验签、幂等、入队 |
| `/api/v1/*` | 外部 API | Token 鉴权、OpenAPI |
| `/api/health` | 健康检查 | 检查 DB/PostgreSQL/本地文件系统 |

### 4.1 流式响应

```ts
// app/api/chat/route.ts（示例）
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return new Response('Unauthorized', { status: 401 })

  // 限流、输入校验、权限、上下文组装
  const result = streamText({ /* ... */ })
  return result.toUIMessageStreamResponse()
}
```

**MUST**：

- 流式接口设置 `Content-Type: text/event-stream`、`Cache-Control: no-cache, no-transform`、`X-Accel-Buffering: no`。
- 客户端断开时中止上游请求（AbortSignal）。
- 记录 usage 与错误；不把完整 Prompt 写入普通日志。

### 4.2 Webhook

**MUST**：

1. 校验签名与时间戳。
2. 校验事件 ID 幂等（`webhook_event` 表）。
3. 写入 outbox / 入队，快速返回 2xx。
4. 处理失败可重试，不阻塞回调方。

---

## 5. API 规范

### 5.1 外部 API

- 路径：`/api/v1/...`。
- 鉴权：`Authorization: Bearer <token>`。
- 版本：路径版本；破坏性变更升版本。
- 文档：OpenAPI 3.1，由 Zod schema 生成。
- 分页：`page`/`pageSize` 或 `cursor`/`limit`。
- 幂等：POST 支持 `Idempotency-Key`。
- 限流：按 Token + IP + 租户。

### 5.2 响应结构

```json
{
  "ok": true,
  "data": {},
  "meta": { "page": 1, "pageSize": 20, "total": 135 }
}
```

```json
{
  "ok": false,
  "error": {
    "code": "CONFLICT_STATE",
    "message": "当前状态不允许提交验收",
    "details": { "missingTasks": 2 }
  }
}
```

### 5.3 缓存与失效

| 数据 | 策略 |
| --- | --- |
| 模板/字典/角色 | `use cache` + `cacheTag` |
| 项目/需求列表 | 默认动态；缓存必须带 tenant/user |
| 看板 KPI/度量 | PostgreSQL 短 TTL 或物化视图 |
| AI 回复 | 不缓存 |
| 静态资源 | 长期缓存 + 内容哈希 |

**MUST**：

- 权限敏感数据不得进入全局共享缓存。
- 写操作后显式失效相关 tag/path。
- 不依赖时间猜测缓存一致性。

---

## 6. 长任务与 Worker 边界

| 任务 | 入口 | 执行 |
| --- | --- | --- |
| 知识入库 | Server Action | `knowledge.ingest` 队列 |
| 产物生成 | Server Action | `artifact.generate` 队列 |
| 流水线运行 | Server Action / Webhook | `pipeline.run` 队列 |
| 通知发送 | 领域事件 | `notification.send` 队列 |
| 度量汇总 | 定时任务 | `metrics.rollup` 队列 |
| 代码执行 | Agent 工具调用 | Sandbox 服务 |

**MUST**：

- 队列任务带 `tenantId`、`actorId`、`idempotencyKey`。
- Worker 任务可重试、可审计、可观察。
- 任务状态落 PostgreSQL；不要只存在 PostgreSQL。
- 失败进入死信队列并告警。

详见 [08-异步实时与可观测性.md](./08-异步实时与可观测性.md)。

---

## 7. 并发、事务与一致性

- 单事务内只修改一个聚合根；跨聚合用领域事件 + outbox。
- 乐观锁：`version` 字段；冲突返回 `CONFLICT_VERSION`。
- 幂等：外部写操作、Webhook、队列任务必须有幂等键。
- 状态流转在事务内校验当前状态，避免并发跳转。
- 批量操作逐条校验权限与状态，返回成功/失败明细。
- 不在数据库事务内调用外部服务（AI、CI、邮件）。

---

## 8. 限流与防滥用

| 场景 | 维度 | 建议 |
| --- | --- | --- |
| 登录 | IP + 账号 | 严格 |
| AI 对话 | 用户 + 项目 | 按 token/分钟 |
| 上传 | 用户 + 租户 | 按大小/次数 |
| Webhook | 来源 + 事件 | 宽松但防重放 |
| 外部 API | Token + IP | 按套餐 |

**MUST**：限流用 PostgreSQL；返回 `429` + `Retry-After`；记录指标。

---

## 9. 反模式

| 反模式 | 后果 | 正确做法 |
| --- | --- | --- |
| 在 Route Handler 里跑流水线 | 超时、实例崩溃 | 入队 Worker |
| 在 Server Action 里直接调模型 SDK | 无法统一计量/降级 | 走 AI 网关 |
| Client 直接查数据库 | 权限泄露 | RSC/Action |
| 全局缓存权限数据 | 串租户/串用户 | 动态或带 key |
| 用 `revalidatePath('/')` 全站失效 | 性能下降 | 精准 tag/path |
| Webhook 同步处理重活 | 回调超时、重放 | 验签 + 入队 |
| 在 Next.js 进程执行用户代码 | 沙箱逃逸风险 | Sandbox 服务 |
| 把长任务放 `after()` | 进程退出丢失 | 队列 |

---

## 10. 后端约束清单

| 编号 | 约束 | 级别 |
| --- | --- | --- |
| B1 | 业务规则只在 `packages/core` | MUST |
| B2 | 所有 Action 鉴权 + 权限 + Zod | MUST |
| B3 | 长任务入队，不在请求进程执行 | MUST |
| B4 | 流式接口用 Node runtime + SSE 头 | MUST |
| B5 | 权限敏感数据不全局缓存 | MUST |
| B6 | 外部写操作幂等 | MUST |
| B7 | Webhook 验签 + 入队 | MUST |
| B8 | 事务内不调用外部服务 | MUST |
| B9 | 错误码结构化，不泄露堆栈 | MUST |
| B10 | 限流用 PostgreSQL + `Retry-After` | SHOULD |
