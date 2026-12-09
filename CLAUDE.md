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

### 1.1 CI 门禁速查（动手前先看这张表）

| required check            | 会在什么情况下挡住你                                             | 本地对应命令                                                                                    |
| ------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `gates/quality`           | lint（含复杂度）/ typecheck / 测试目录 / 架构 / proxy / 版本基线 | `pnpm lint`、`pnpm typecheck`、`gate:tests`、`gate:architecture`、`gate:proxy`、`gate:versions` |
| `gates/prisma`            | 改了 schema 却没迁移，或迁移跑不通                               | `PRISMA_SHADOW_DATABASE_URL=... gate:prisma`                                                    |
| `gates/test`              | 单测失败                                                         | `pnpm test`                                                                                     |
| `gates/coverage`          | 覆盖率下降 >2pt 或低于阈值                                       | `pnpm test:coverage` + `gate:coverage`                                                          |
| `gates/build`             | 构建失败或首屏 JS 增长 >10%                                      | `pnpm turbo run build` + `gate:bundle`                                                          |
| `gates/security`          | L1 密钥 / L2 危险代码 / L3 依赖 CVE / L4 基础设施                | `node apps/ci/security/scan.mjs --tracked`                                                      |
| `gates/dependency-review` | PR 新增依赖有高危 CVE 或不允许的许可证                           | 无法本地复现，交 CI                                                                             |
| nightly `image-scan`      | 两个 Dockerfile 构建失败或镜像有高危漏洞（每日，不阻塞 PR）      | `docker build -f infra/docker/web.Dockerfile .`                                                 |

> 记住三件事：**先跑 `scan.mjs`（最便宜）**、**按改动范围选门禁**、**红灯先读日志**。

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

### 2.2 本地预检（按改动范围选最小集合，见 §3.4）

```bash
pnpm lint
pnpm typecheck
pnpm test
node apps/ci/security/scan.mjs --tracked
pnpm --filter @softfactory/ci run gate:tests
pnpm --filter @softfactory/ci run gate:architecture
pnpm --filter @softfactory/ci run gate:proxy
pnpm --filter @softfactory/ci run gate:versions
```

按触发条件追加（不要无条件全跑）：

| 改动涉及                                                               | 追加                                                                           |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `packages/db/prisma/**`                                                | `PRISMA_SHADOW_DATABASE_URL=... pnpm --filter @softfactory/ci run gate:prisma` |
| `packages/*/test/**`、`apps/*/test/**`（测试位置）                     | `pnpm --filter @softfactory/ci run gate:tests`                                 |
| `packages/*/src/**`、`apps/*/src/**`、各包 `vitest.config.*`、lockfile | `pnpm test:coverage` + `pnpm --filter @softfactory/ci run gate:coverage`       |
| `apps/web/**`（路由/组件）                                             | `pnpm turbo run build --filter @softfactory/web` + `gate:bundle`               |
| `infra/docker/**`、`infra/nginx/**`、`.github/workflows/**`            | `node apps/ci/security/scan.mjs --tracked`（必跑，不要只看 diff）              |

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

1. 以下 required checks 全部通过：`gates/quality`、`gates/prisma`、`gates/test`、`gates/coverage`、`gates/build`、`gates/security`、`gates/dependency-review`。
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
- **所有 action 必须按 commit SHA 固定**（注释里写版本号），升级由 Dependabot 提 PR。新增 action 时不要写 `@v3` 这类浮动 tag。

### 3.1 门禁分层（写代码时就按这个对齐）

| 层     | 门禁                                                                          | 触发             |
| ------ | ----------------------------------------------------------------------------- | ---------------- |
| 快速   | `gates/quality`：lint（含复杂度）、typecheck、测试目录、架构、proxy、版本基线 | 每次 PR          |
| 数据   | `gates/prisma`：迁移漂移 + 在独立空库真实 `migrate deploy`                    | 每次 PR          |
| 正确性 | `gates/test`（affected）、`gates/coverage`（全仓汇总）                        | 每次 PR / 变动时 |
| 构建   | `gates/build`：affected 构建 + 路由体积预算                                   | 每次 PR          |
| 安全   | `gates/security`：L2 代码 / L3 依赖 / L4 基础设施                             | 每次 PR          |
| 安全   | `gates/dependency-review`：本 PR 新增依赖的 CVE 与许可证                      | PR               |
| 交付   | nightly `image-scan`：web / worker 镜像可构建 + 漏洞扫描                      | 每日（不进 PR）  |
| 全量   | nightly：全量测试、严格迁移、镜像漏洞扫描                                     | 每日             |

**多层漏洞模型（写代码前先自查，别等 CI 报）：**

- **凭据**：任何密钥、token、连接串都不许进仓库；示例值放 `.env.example` 且用占位符。
  > 注意：仓库**没有**自动密钥扫描（2026-12 有意移除，见 `apps/ci/README.md` §12.3）。
  > 这条只能靠人和 code review 保证，不要假设 CI 会拦住。- **L2 code**：不用 `eval`/`new Function`、不拼接 shell、不用 `dangerouslySetInnerHTML`、
  > 不关 TLS 校验、不用 MD5/SHA1 做安全用途、不在 `$queryRaw` 模板里插值、不用 `Math.random` 生成 token。
- **L3 deps**：新增依赖先确认无高危 CVE；升大版本要单独 PR。
- **L4 infra**：Dockerfile 固定基础镜像 tag + 非 root 用户；compose 生产口令走环境变量；nginx 必须带安全响应头。

误报只能通过 `apps/ci/security/rules.json` 的 `allowlist`（含 `reason` 与 `expires`）精确豁免，禁止删规则、降等级或 `continue-on-error`。

### 3.2 本地看门禁怎么跑（别全量重跑）

CI 的每个 job 都能在本地复现，但**按改动范围**挑最小的那条：

```bash
node apps/ci/security/scan.mjs --tracked       # 改代码/配置后最便宜的检查，先跑这个
pnpm --filter @softfactory/ci run gate:tests        # 动了测试文件位置时
pnpm test:coverage                              # 改了含测试的 src 时（比 pnpm test 慢）
```

### 3.3 提高效率的硬规则（给 Agent 自己）

1. **一次只开一个工作树**，同一任务内不要反复 `pnpm install`；依赖没变就不要重装。
2. **不要重复跑同一条门禁**：本地跑过且通过、之后没有新的相关改动的，提交前不要重跑。
3. **先跑最便宜的检查**（`scan.mjs` → lint/typecheck → 单测 → 构建），失败即停，修完再继续。
4. **CI 红灯先读日志**：`gh run view <id> --log-failed`，不要靠猜或整批重跑。
5. **不要为"让 CI 变绿"而重写无关文件**；只改与失败原因直接相关的行。
6. 本地无法复现的（Docker 构建、Trivy、dependency-review）交给 CI，不要在本机长时间试错。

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
pnpm db:prune             # 清理 7 天前的 login_attempt（生产由 worker 每日 03:00 自动跑）
pnpm env:sync             # 同步根 .env 到 apps/web/.env.local 与 apps/worker/.env
                          # 注意：不覆盖 packages/db/.env，Prisma CLI 需要它
docker compose -f infra/docker-compose.dev.yml up -d postgres
```

### 5.1 演示账号（`pnpm db:seed` 生成）

全部归属组织 `softfactory`，覆盖 3 种组织角色与 5 种项目角色，用于验证权限矩阵：

| 邮箱 | 密码 | 组织角色 | 项目角色 |
| --- | --- | --- | --- |
| `owner@softfactory.dev` | `Owner12345` | owner | owner |
| `admin@softfactory.dev` | `Admin12345` | admin | pm |
| `dev@softfactory.dev` | `Dev1234567` | member | dev |
| `qa@softfactory.dev` | `Qa1234567` | member | qa |
| `viewer@softfactory.dev` | `Viewer12345` | member | viewer |
| `disabled@softfactory.dev` | `Disabled12345` | member | — |

`disabled@softfactory.dev` 的 `status` 为 `disabled`，用于验证禁用账号无法登录。

> 旧的 `demo@example.com / demo123` 是早期 seed 残留，已不在 `seed.ts` 中，重建数据库后会消失。
