# 项目协作规则

## 工作流（必须遵守）

1. **先问清楚再动手**：收到任务后，先用提问把需求确认清楚（尤其是含糊的细节、交互方式、范围边界），确认后再实现。不要带着假设直接写代码。
2. **快速完成**：需求确认后立即实现，动作利落，不绕弯、不铺陈。
3. **只做基础检测**：完成后只做必要的语法 / 结构检测（如 `node --check`、重复 ID 检查等），通过即可。
4. **不要自行审查图片**：写完不要自己截图、看图片做视觉审查，把时间省下来。
5. **通知后等待反馈**：检测通过后直接通知用户完成，然后停下来等用户反馈；不要继续自查或自行扩展。

## Git 规则（强制，详见 CLAUDE.md）

6. **改代码必须开工作树 + 新分支**：`git worktree add` 到仓库同级目录，分支命名 `type/slug`。禁止直接在 `main` 上改。
7. **必须走 PR**：`gh pr create --base main`，七道 required check 全绿才可合入（`quality` / `prisma` / `test` / `coverage` / `build` / `security` / `dependency-review`）。
8. **只 squash 合入**：`gh pr merge <n> --squash --delete-branch`。`main` 由 Ruleset `main-protection` 保护（含 `strict`，分支落后于 main 会被拒绝合入）；直推会被拒，不要尝试强推。
9. **CI 红灯不合入**：失败先看日志（`gh run view <id> --log-failed`），在同一分支补提交；不得降低门禁阈值或跳过检查。

## 测试与目录（强制）

10. **测试文件一律放在 `test/` 目录**：`packages/<pkg>/test/`、`apps/<app>/test/`，**不要放在 `src/` 里**。目录结构镜像 `src`：
    ```
    packages/core/src/permissions/index.ts  →  packages/core/test/permissions/index.test.ts
    apps/web/src/server/password.ts         →  apps/web/test/server/password.test.ts
    ```
    由 `gate:tests` 强制（`apps/ci/scripts/check-test-placement.mjs`），放错位置直接红。
11. **覆盖率只统计 `src/`**：各包 `vitest.config.ts` 必须写清 `test.include: ["test/**/*.test.ts"]`，且 `coverage.include: ["src/**/*.ts"]`。新建包这两个字段都要配。
12. **测试报告留在各自包内**：不要给 `reportsDirectory` 指到仓库根 `coverage/`。多个包并行写会互相覆盖，让覆盖率门禁报假回归（见 `apps/ci/README.md` §12.1）。
13. **测试里的相对 import 指向 `src`**：因为测试已移出 `src`，`import ... from "../../src/server/password"` 是正常的，不要为了少写 `../` 把测试挪回源码目录。

## 效率规则

14. **先跑最便宜的检查**：改完先 `node apps/ci/security/scan.mjs --tracked`，再 lint/typecheck，最后单测/构建；失败即停，不要跑完一整套再修。
15. **按改动范围选门禁**：见 CLAUDE.md §2.2 的触发表，没触及的不要重跑。
16. **依赖没变就不重装**：同一工作树内不要反复 `pnpm install`。
17. **不重复跑已通过的检查**：本地通过且之后没有相关改动，提交前不用再跑一遍。
18. **不要为变绿改无关代码**，也不要用 `continue-on-error`、降阈值、删规则绕过门禁；安全误报走 `apps/ci/security/rules.json` 的 allowlist（含 reason + expires）。
19. **批量改动要验穿透性**：用脚本批量改文件时（尤其是替换路径、转义字符），改完必须抽样对比原始内容，确认没有误改字符串字面量里的 `\n`、`\\` 等转义。曾经用脚本批量把 `\n` 改成 `/n`，让两个测试莫名其妙变红。

## 备注

- 效果由用户自己查看，按反馈再迭代。
- 提问时把选项和取舍说清楚，让用户一次选完。
