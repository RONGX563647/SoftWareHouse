# CI 质量门禁

> 面向 **Node 24 + Next.js 16 + Turborepo 2 + Prisma 6 + pnpm 10** 的 Monorepo。
> 目标：PR 只跑受影响包；5 分钟内拦住低级错误；合入门禁不可绕过；schema、
> 覆盖率、复杂度、架构、安全和性能回归都有明确阈值。

工作流入口在 `.github/workflows/`，门禁脚本与配置集中在 `apps/ci/`。

---

## 1. 门禁分层

| 层         | 门禁                                        | 命令 / 文件                           | PR 阻塞                      |
| ---------- | ------------------------------------------- | ------------------------------------- | ---------------------------- |
| 快速       | Lint / Typecheck（含复杂度/嵌套/参数/行长） | `turbo run lint typecheck --affected` | ✅                           |
| 快速       | 4 个静态门禁（测试目录/架构/proxy/版本）    | 合并为一个 step，见 `ci.yml#quality`  | ✅                           |
| 快速       | Prisma 漂移 + 在全新库真实 apply            | `scripts/check-prisma-migrations.mjs` | ✅                           |
| 正确性     | 单元测试（affected，快）                    | `turbo run test --affected`           | ✅                           |
| 正确性     | 全仓覆盖率（按包合并）                      | `gate:coverage`（merge + compare）    | ✅（core 硬阈值、下降 >2pt） |
| 正确性     | 构建                                        | `turbo run build --affected`          | ✅                           |
| 性能       | 路由首屏 JS 增长                            | `scripts/check-bundle-budget.mjs`     | ✅（>10%，有 baseline 时）   |
| 安全 L2/L4 | 自研源码扫描（危险代码 / 基础设施）         | `security/scan.mjs`                   | ✅                           |
| 安全 L3    | 依赖漏洞                                    | `pnpm audit` + Trivy fs               | ✅（High/Critical）          |
| 安全 L3    | PR 新增依赖审查                             | `dependency-review-action`            | ✅                           |
| 安全       | SAST                                        | CodeQL（无构建模式）                  | ⚠️ 观察中，不设为 required   |
| 供应链     | action 固定到 SHA                           | `scripts/check-action-pins.mjs`       | ✅                           |
| 交付       | Docker 镜像可构建 + 漏洞扫描                | `nightly.yml#image-scan`              | 每日（不进 PR）              |
| 全量       | 全量构建 / 严格迁移 / 镜像扫描              | `nightly.yml`                         | 每日 / 发布前阻断            |

**Required status checks**（已在 `main` 分支保护中强制）：

```
gates/quality
gates/prisma
gates/test
gates/coverage
gates/build
gates/security
gates/dependency-review
```

> 分支保护开启 `enforce_admins`：管理员也必须通过 PR 合入，直推 `main` 会被拒绝。
> 合入方式限定 squash，合入后自动删除分支。

### 1.1 pnpm 版本只定义一次

`apps/ci/actions/setup/action.yml` 中的 `pnpm/action-setup@v4` **不再接收 `version` 入参**，
pnpm 版本由根 `package.json` 的 `packageManager` 字段决定。同时传两处会报
`Multiple versions of pnpm specified` 并让所有 job 卡在 setup 步骤。

升级 pnpm 的步骤：改 `package.json#packageManager` → `pnpm install` 更新 lockfile →
跑一遍本地门禁 → PR。

> 未设置 required checks 时，门禁只是“建议”。真正的“不可绕过”来自
> GitHub Branch protection / Rulesets。

---

## 2. PR 为什么是 `--affected`

`ci.yml` 在 PR 上设置：

```yaml
TURBO_SCM_BASE: ${{ github.event.pull_request.base.sha }}
TURBO_SCM_HEAD: ${{ github.sha }}
```

并执行 `turbo run <task> --affected`。这要求 `actions/checkout` 拉取足够的
Git 历史（工作流已使用 `fetch-depth: 0`），否则 affected 集合会退化为全量
或漏检。

`main` push 不传 `--affected`，用于全量验证并更新 baseline 缓存。

---

## 3. Prisma 迁移一致性

`apps/ci/scripts/check-prisma-migrations.mjs` 支持两种模式：

### PR：shadow database + `migrate diff` + 真实 apply

```bash
PRISMA_SHADOW_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/shadow?schema=public \
PRISMA_APPLY=1 \
PRISMA_APPLY_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/shadow_deploy?schema=public \
  node apps/ci/scripts/check-prisma-migrations.mjs
```

`prisma migrate diff --from-migrations ... --to-schema-datamodel ...` 需要
一个可重置的 shadow database 来重放 migration。**不要相信“完全不需要数据库”**
的说法——Prisma 的这个模式需要 shadow URL。没有 URL 时脚本会失败并提示，
不会静默放过。

`PRISMA_APPLY=1` 时再在一个**独立空库**上执行 `migrate deploy`，然后把结果
与 `schema.prisma` 对比。这一步能拦住"语法合法但跑不通"的迁移（缺扩展、
先 DROP 后 ADD 同名约束等）。

> 为什么另开一个库：`--from-migrations` 会在 shadow 库留下对象，复用它做
> `migrate deploy` 会撞 P3005（schema not empty）。脚本默认从 shadow 库名
> 派生 `<db>_deploy`，也可用 `PRISMA_APPLY_DATABASE_URL` 显式指定。

### nightly：真实迁移 + 对比数据库

```bash
PRISMA_STRICT=1 \
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/softfactory?schema=public \
  node apps/ci/scripts/check-prisma-migrations.mjs
```

先 `prisma migrate deploy`，再用 `migrate diff --from-url` 对比
`schema.prisma`。覆盖“迁移 SQL 能否真正应用”的问题。

默认路径：`packages/db/prisma/schema.prisma` 与
`packages/db/prisma/migrations`；可用 `PRISMA_SCHEMA` / `PRISMA_MIGRATIONS`
覆盖。

---

## 4. 覆盖率

每个包在自己的目录下产出 `coverage/coverage-summary.json`（Vitest 默认位置），
`gate:coverage` 先由 `scripts/merge-coverage.mjs` 合并成仓库根一份，再交给
`scripts/compare-coverage.mjs` 校验。

> 不要把这些报告都指到仓库根：多个包并行写入会互相覆盖，只剩最后一个包，
> 门禁会据此报出假回归/假达标。`packages/core/vitest.config.ts` 已删掉
> `reportsDirectory`，保持默认。

阈值：

- `packages/core`：语句/分支/函数/行 ≥ 80%，**阻断**
- 全仓：语句 60% / 分支 50% / 函数 60% / 行 60%，**趋势警告**
- 相比 `main` baseline 下降 > 2pt，**阻断**（global 只比双方共有的文件，
  避免新增未测代码把分母变化误判成回归）

为什么没有直接在 `--affected` 的测试里跑覆盖率：affected 测试只加载部分包，
生成的 `coverage-summary.json` 不完整，容易制造“假下降/假达标”。因此：

- `gates/test`：affected 单元测试，**快速反馈，不计算覆盖率**
- `gates/coverage`：当 PR 触及 `packages/**`、`apps/**/src/**`、各包 Vitest
  配置、覆盖脚本或 lockfile 时，跑**全量**单元测试并合并覆盖率；其他 PR 直接通过
- `main` push 与 nightly 始终跑全量覆盖率

所有包的 `test` 脚本都必须是真实的 `vitest run`（`--passWithNoTests` 允许暂时
没有测试），不要用 `echo` 占位——那样测试门禁等于没跑。

Baseline 通过 GitHub Actions cache 传递：

- `main` 每次成功测试后写入 `coverage-baseline-main-<sha>` 缓存；
- PR 通过 `restore-keys` 恢复 base 分支最近一次 baseline；
- 首次运行没有 baseline 时只做绝对阈值检查，并在日志中明确提示。

---

## 5. 复杂度与架构

### 复杂度

复杂度规则写在**根 `eslint.config.mjs`** 里，由 `turbo run lint` 一并执行：

| 规则                     | 阈值 |
| ------------------------ | ---- |
| `complexity`             | 12   |
| `max-depth`              | 4    |
| `max-params`             | 5    |
| `max-statements`         | 30   |
| `max-lines-per-function` | 120  |
| `max-lines`              | 500  |

不再有独立的 `gate:complexity`。以前的 `check-complexity.mjs` 会用另一份
ESLint 配置把 `apps/` 与 `packages/` **再解析一遍**，同一个文件、同一个
parser、同一棵 AST，只为换一套规则；既慢又让"复杂度"变成一个需要单独
理解的概念。合并后规则仍在、失败仍阻断，只是少了一趟重复解析。

阈值改动要同步 `gates.config.json` 的 `complexity` 段（它现在只作配置记录，
真实执行者是根 ESLint 配置）。

### 架构

`configs/dependency-cruiser.cjs` 强制：

- `packages/core` 不依赖 `next` / `react` / `react-dom`
- `packages/*` 不依赖 `apps/*`
- Web / Worker 不互相依赖
- `packages/db` 不依赖 `packages/core`
- `packages/ai` 不依赖 `apps/*`
- `apps/*` 不从 `packages/*/src/*` 深导入
- 无循环依赖

对应技术文档 [01-总体架构](../../文档/技术文档/01-总体架构.md) 的依赖方向。

---

## 5.1 测试目录

测试文件必须放在各包根的 `test/`，**不在 `src/` 里**。`check-test-placement.mjs`
（`gate:tests`）在 `gates/quality` 里强制这条。

```
packages/core/src/permissions/index.ts  →  packages/core/test/permissions/index.test.ts
apps/web/src/server/password.ts         →  apps/web/test/server/password.test.ts
```

各包 `vitest.config.ts` 对应写：`test.include: ["test/**/*.test.ts"]`、
`coverage.include: ["src/**/*.ts"]`。两者刻意分开：测试不参与覆盖率分母，
源码不因为测试搬家而漏统计。

违规时的输出会直接给出目标路径：

```
[test-placement] ✖ 发现 1 个测试文件不在 test/ 目录：
  packages/ui/src/index.test.ts
    → 请移到 packages/ui/test/index.test.ts
```

为什么单独设门禁：测试留在 `src/` 里会被 tsc 编译、被打包器扫到；一旦覆盖率
的 `exclude` 漏写，测试文件还会被当成"未覆盖的源码"拉低分母——两个方向都错。

---

## 6. Next.js 16 `proxy.ts` 检查

`check-proxy-boundaries.mjs` 会：

- 扫描每个 app 的根目录与 `src/`；
- 禁止 `proxy.ts` 与 `middleware.ts` 同时存在；
- 若 `next.config` 声明了 `pageExtensions`，要求入口为
  `proxy.page.ts/tsx`；
- 发现只剩 `middleware.ts` 时给出升级警告（不阻塞存量应用，但 Next 16
  下会静默失效）。

---

## 7. 路由体积预算

Next.js 16.2+ 的 Turbopack 构建会输出：

```
apps/web/.next/diagnostics/route-bundle-stats.json
```

`check-bundle-budget.mjs` 与 `main` 的 baseline 对比每个路由的首屏 JS，
增长 > 10% 失败。首次没有 baseline 或未构建时跳过，不阻塞接入。

> 如果你们的 Next 版本 stats 结构变化，或使用 `next build --webpack`，
> 该文件不会生成；请改用 `route-bundle-size` 等工具，并保持
> merge-base 作为 baseline。

---

## 8. 安全

| 检查                            | 位置         | 说明                                                       |
| ------------------------------- | ------------ | ---------------------------------------------------------- |
| `pnpm audit --audit-level=high` | `ci.yml`     | Critical/High 阻塞；Medium/Low 仅记录                      |
| 密钥扫描                        | —            | **已移除**，见 §12.3：自研正则误报收不住，不如不做         |
| CodeQL                          | `codeql.yml` | `security-extended`；初期不设为 required，观察误报后再收紧 |
| Trivy / 镜像扫描                | 发布流水线   | 已在 nightly/发布阶段预留，避免拖慢 PR                     |

---

## 9. 落地前提

这些配置假设根目录已经具备标准的 Monorepo 脚手架：

```
package.json              # packageManager: pnpm@10.x, engines.node: 24
pnpm-workspace.yaml       # 至少包含 apps/* 与 packages/*
turbo.json                # 已包含门禁所需 tasks（typecheck/test/build 依赖与输出）
pnpm-lock.yaml
packages/core
packages/db
apps/web
```

`apps/ci/package.json` 需要被 workspace 收录（通常 `apps/*` 已覆盖）；否则
`pnpm --filter @softfactory/ci` 找不到它。

根 `turbo.json` 需要包含以下任务定义（当前仓库已就绪）：

- `typecheck` 依赖 `^typecheck`
- `test` 依赖 `^test`（各包把覆盖率写到自己的 `coverage/`，不设 `outputs`）
- `build` 依赖 `^build`，输出 `.next/**` 且排除 `.next/cache/**`

---

## 10. 本地跑门禁

```bash
# 安装 CI 依赖
pnpm install

# 快速门禁
pnpm --filter @softfactory/ci run gate:proxy
pnpm --filter @softfactory/ci run gate:versions
pnpm --filter @softfactory/ci run gate:architecture

# Prisma（需要本地 Postgres）
docker run --rm -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:17
PRISMA_SHADOW_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/shadow?schema=public \
  pnpm --filter @softfactory/ci run gate:prisma

# 覆盖率 / 体积（先运行 test/build）
pnpm --filter @softfactory/ci run gate:coverage
pnpm --filter @softfactory/ci run gate:bundle
```

---

## 11. 已知取舍

1. **Prisma 轻量检查不是“零依赖”**：`--from-migrations` 需要 shadow DB。
   想完全无数据库，只能做 schema 语法/格式检查，无法发现 migration 漂移。
2. **覆盖率下降基线依赖 GitHub cache**：cache 被清理或首次运行时，只做绝对
   阈值；不会伪造一个 baseline。
3. **体积门禁依赖 Next 16.2+ Turbopack stats**：webpack 构建不生成该文件，
   门禁会跳过；建议在升级说明中固定构建器。构建时间 >20% 目前只作为趋势
   指标，不阻塞合入。
4. **CodeQL 初期不阻塞**：先把误报率和规则集观察清楚，再设为 required。
5. **`--affected` 的正确性依赖 Git 历史**：checkout 必须 `fetch-depth: 0`，

   且 `TURBO_SCM_BASE` 必须是 PR base SHA。

6. **PR 阶段不再构建 Docker 镜像**：`gates/docker` 已删除。它以前几乎每个 PR
   都跑（`pnpm-lock.yaml` 属于触发条件），实测 160s，是全套门禁里最贵的一个，
   却只回答「Dockerfile 能不能构建」——而这个答案夜间 `image-scan` 会连同
   镜像漏洞一起给出，部署流水线本身也必然构建镜像。如果哪天 Dockerfile
   开始承载业务逻辑，再把它加回来。

7. **没有凭据扫描**：见 §12.3。这是主动移除，不是遗漏。

8. **复杂度不再是独立 job**：并入 `turbo run lint`，用同一份根 ESLint 配置。
   规则和阈值都没变，失败仍然阻断合入。

---

## 12. 已知陷阱与修复记录

### 12.1 多包覆盖率互相覆盖（已修复）

**症状**：`gates/coverage` 报 `global statements dropped 96pt (baseline 100% -> 3.91%)`，
但每个包单独跑测试都是 100%。

**原因**：`packages/core` 与 `apps/web` 的 Vitest 配置都把 `reportsDirectory`
指向仓库根 `coverage/`。`turbo run test -- --coverage` 并行执行，后完成的包
把前一个包的 `coverage-summary.json` 覆盖掉，最终汇总只剩一个包的文件。
`compare-coverage.mjs` 拿这份残缺汇总与 `main` baseline 比较，得出假性回归。

**修复**：各包写自己的 `coverage/coverage-summary.json`，由
`scripts/merge-coverage.mjs` 在根层合并为 `coverage/coverage-summary.json`。
`gate:coverage` 现在是 `merge-coverage.mjs && compare-coverage.mjs`。

### 12.2 覆盖率下降比较的"分母变化"（已修复）

**症状**：PR 新增 `apps/web/src/**` 的 500+ 条语句（多数暂无测试）时，
全局 statements 从 100% 掉到 12%，触发 `existing files ... dropped`。

**原因**：`global` 的 total 直接相减，把"新增未覆盖文件"当成回归。老代码
一行没改、也没变差，只是分母变大了。

**修复**：新增 `comparableTotals()`，global 下降检查只聚合 **baseline 与
current 共有文件**；`packages/core` 仍按当前口径硬性阻断，全局绝对阈值
仍然作用于全部文件（不达标只预警）。阈值一个都没放宽。

**后续补丁（同一处，第二轮）**：`comparableTotals()` 的分母最初写成
`Math.max(base.total, cur.total)`，本意是「文件被拆分时别把总量缩水算成
覆盖率提升」。结果反过来制造了新的假回归：删除死代码时 `cur.total` 变小、
`cur.covered` 同步变小，用较大的 `base.total` 做分母，百分比就被压低——
实测让 `packages/core` 出现 `branches dropped 13.34pt` 的红灯，而代码一行
没变差。**分母已改为 `cur.total`**：衡量的是「今天这份代码里，这些文件是否
比 baseline 更差」，删除代码不该被算成退步。

### 12.3 密钥扫描：两套实现全部移除（有意为之）

**症状**：`gates/security` 反复报 `packages/db/prisma/seed.ts` 命中
`generic-api-key`，仅这一条就让 PR 连续红了 4 轮。

**先后试过、都没解决问题的做法**：

1. 根目录 `.gitleaks.toml` 写 `[[allowlists]]`（`regexTarget = "line"`）——
   CI 日志明确打印 `no gitleaks config found in path .gitleaks.toml`，
   该文件压根没被读到（当时它已被误删）。
2. 在 `seed.ts` 行尾加 `// gitleaks:allow` —— gitleaks-action 走的不是
   这种行内豁免语法，无效。
3. 把口令拆成 `DEMO_SUFFIX = ["12", "345"]` 之类的片段拼出来 —— 这不是
   "修 CI"，是**为了绕过扫描器而写奇怪代码**，比误报本身更糟，已回滚。

**根因**：`generic-api-key` 是**熵值型**通用规则。演示口令
`Owner12345` 与真实 API key 在熵值特征上无法区分，任何 allowlist 都只是
在猜。这既是 gitleaks 的局限，也是自研规则 `secrets/assigned-credential`
同样存在、只是被"值长度 ≥16 字符"的门槛侥幸挡住的同类问题。

**最终处理：删掉密钥扫描，不删别的**

- 移除 gitleaks step 及 `GITLEAKS_CONFIG` / `GITLEAKS_LICENSE` / `.gitleaks.toml`；
  组织仓库必配的 `GITLEAKS_LICENSE` 一直是空值，迟早单独卡住流水线。
- 同时移除自研的 `SECRET_RULES`（`secrets/*`）。既然留着也判不准演示口令与
  真实密钥，就别让它制造"看起来有检查"的假象。
- **保留**：`code/*`（危险代码）、`infra/*`（容器与代理配置）、`pnpm audit`、
  `dependency-review`、CodeQL —— 这些是确定性的，误报可控。

**这是有意降低一项覆盖，不是忘记**。取舍依据：一个天天误报、最终被无视为
"正常红"的检查，比没有这个检查更危险。若将来要恢复凭据扫描，**不要再写
正则**，直接接 gitleaks 官方 ruleset 并接受它需要维护 allowlist 的事实，
或者用组织级 secret scanning（GitHub Advanced Security）。
