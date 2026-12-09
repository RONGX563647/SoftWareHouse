# CLAUDE.md · SoftFactory 项目规则

> 本文件是 Agent 在本仓库工作时的**强制规则**。与 [`AGENT.md`](./AGENT.md) 中的协作习惯（先问清楚、快速实现、只做基础检测、不自行截图审查、通知后等待反馈）同时生效；两条冲突时，本文件的 Git/CI 规则优先。

---

## 1. 项目速览

Next.js 16 + React 19 + Tailwind v4 + Prisma 6 + PostgreSQL 17 全栈 Monorepo（pnpm workspace + Turborepo）。

| 目录                 | 职责                                           |
| -------------------- | ---------------------------------------------- |
| `apps/web`           | Next.js 应用（RSC / Server Actions / Auth.js） |
| `apps/worker`        | pg-boss 消费进程                               |
| `apps/ci`            | 质量门禁脚本与配置                             |
| `packages/core`      | 领域逻辑（权限、状态机、存储），**框架无关**   |
| `packages/contracts` | Zod 契约                                       |
| `packages/db`        | Prisma schema / 迁移 / 种子                    |
| `packages/ai`        | AI 网关抽象                                    |
| `packages/ui`        | 共享 UI 工具                                   |

依赖方向由 `apps/ci/configs/dependency-cruiser.cjs` 强制：`apps → packages`，`packages` 不得反向依赖 `apps`，`packages/core` 不得依赖 Next/React，`packages/db` 不得依赖 `packages/core`，web 与 worker 互不引用。

---

## 2. Git 工作流（强制，无例外）

**只要涉及代码改动（含配置、文档、脚本），必须走以下流程。禁止直接在主工作区 `main` 上修改并推送。**

### 2.1 新建工作树 + 新分支

每个任务一个独立工作树，不污染主工作区：

```bash
# 在仓库根目录执行；工作树放在仓库同级目录，避免嵌套进仓库
git worktree add "../$(basename "$PWD")-wt/<task-slug>" -b <type>/<task-slug> main
cd "../$(basename "$PWD")-wt/<task-slug>"
pnpm install --frozen-lockfile
```

> 工作树必须在仓库目录之外（同级目录），否则 `apps/ci` 的架构与扫描门禁会把工作树当成重复源码。

- `type` 取 `feat` / `fix` / `chore` / `refactor` / `docs` / `test`。
- 分支名用 kebab-case，例如 `chore/ci-workflow-guardrails`、`feat/requirement-board`。
- 一个工作树只做一件事；任务完成并合入后执行 `git worktree remove <path>`。

### 2.2 本地预检（推送前必须全绿）

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm --filter @softfactory/ci run gate:complexity
pnpm --filter @softfactory/ci run gate:architecture
pnpm --filter @softfactory/ci run gate:proxy
pnpm --filter @softfactory/ci run gate:versions
```

改动涉及 Prisma 时额外跑：`PRISMA_SHADOW_DATABASE_URL=... pnpm --filter @softfactory/ci run gate:prisma`。
改动涉及 `packages/core` / `apps/web/src` / lockfile 时额外跑：`pnpm turbo run test -- --coverage` + `gate:coverage`。

### 2.3 提交与 PR

```bash
git add -A
git commit -m "type(scope): 中文简述"     # 例：chore(ci): 修复 pnpm 版本冲突
git push -u origin <branch>
gh pr create --base main --fill
```

- 提交信息格式：`type(scope): 简述`，说明"为什么"而非罗列"改了什么"。
- PR 描述必须写清：变更动机、影响范围、本地已跑过的门禁、未覆盖的验证点。

### 2.4 合入条件（缺一不可）

1. `gates/quality`、`gates/prisma`、`gates/test`、`gates/coverage`、`gates/build`、`gates/security` 全部通过。
2. PR 与 `main` 无冲突。
3. 使用 **squash merge** 合入，合入后删除远端分支。

```bash
gh pr merge <number> --squash --delete-branch
```

### 2.5 绝对禁止

- ❌ 直接 `git push` 到 `main`（分支保护已开 `enforce_admins`，会被拒绝）。
- ❌ `git push --force` / `--force-with-lease` 到 `main`。
- ❌ 绕过 PR 合入（包括"只是改个文档"）。
- ❌ 提交 `.env`、`.env.local`、`packages/db/.env`、凭据、`.idea/`、`.workbuddy/`、`.data/` 下的内容。
- ❌ 在 CI 红灯时合入 PR（除非你有明确授权，并在 PR 中说明原因）。

### 2.6 CI 失败处理

- 先读日志定位（`gh run view <run-id> --log-failed`），在**同一分支**补提交，不要新建 PR。
- 与本次改动无关的既有失败，单独开 issue 或用独立 PR 修复，不要夹带。
- 不要为了让 CI 变绿而降低门禁阈值、跳过检查、或用 `continue-on-error`。

---

## 3. CI 与门禁说明

工作流入口：`.github/workflows/ci.yml`（PR + main push）、`nightly.yml`（全量）、`codeql.yml`（SAST）。
门禁脚本与阈值：`apps/ci/`，详见 [`apps/ci/README.md`](./apps/ci/README.md)。

- PR 默认 `--affected`（只跑受影响包），依赖 `fetch-depth: 0` 与 `TURBO_SCM_BASE`。
- pnpm 版本**只在 `package.json#packageManager` 定义**，工作流不要再传 `pnpm-version`。
- 覆盖率 baseline 与体积 baseline 通过 Actions cache 从 `main` 传递；无 baseline 时只做绝对阈值检查。

---

## 4. 编码约定

- TypeScript 严格模式 + `noUncheckedIndexedAccess`；禁止 `any`（必要时 `unknown` + 收窄）。
- 业务规则放 `packages/core`，Web/Worker 只做适配；不要在两处重复实现状态机或权限。
- 校验与契约放 `packages/contracts`（Zod），Server Action / Route Handler 入参必须过 schema。
- 权限判定以后端 `can()` / `canOrg()` 为准，前端隐藏入口不是安全边界。
- 长任务入 pg-boss 队列，不在请求进程里跑。
- 新页面/路由需同步 `文档/技术文档/15-附录.md` 的路由清单。

---

## 5. 常用命令

```bash
pnpm dev                  # 全仓 dev（turbo）
pnpm --filter @softfactory/web dev
pnpm --filter @softfactory/worker dev
pnpm db:generate / db:migrate / db:seed
pnpm env:sync             # 同步根 .env 到 apps/web/.env.local 与 apps/worker/.env
                          # 注意：不覆盖 packages/db/.env，Prisma CLI 需要它
docker compose -f infra/docker-compose.dev.yml up -d postgres
```

演示账号：`demo@example.com / demo123`。
