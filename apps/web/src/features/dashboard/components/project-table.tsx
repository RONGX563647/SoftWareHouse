import { cn } from "@/lib/utils";
import type { ProjectRow } from "../queries";
import { EmptyState } from "./dash-card";

/**
 * 项目阶段与风险的中文标签。
 * 数据库里存的是英文标识（planning / development / testing ...），
 * 展示层集中在这里翻译，避免同一个词在页面上出现两种写法。
 */
const STAGE_LABELS: Record<string, string> = {
  planning: "方案设计中",
  clarify: "需求澄清",
  development: "AI 编码中",
  review: "待审核",
  testing: "测试中",
  deployed: "已上线",
  archived: "已归档",
};

const RISK_LABELS: Record<string, { text: string; className: string }> = {
  normal: { text: "正常", className: "text-[var(--color-success)]" },
  watch: { text: "需关注", className: "text-[var(--color-warning)]" },
  high: { text: "高风险", className: "text-[var(--color-danger)]" },
};

const DEFAULT_RISK = { text: "正常", className: "text-[var(--color-success)]" };

const ROLE_LABELS: Record<string, string> = {
  OWNER: "负责人",
  PM: "产品",
  DEV: "开发",
  QA: "测试",
  VIEWER: "只读",
};

function Progress({ done, total }: { done: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-full max-w-[120px] overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary/70 transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{percent}%</span>
    </div>
  );
}

/**
 * 我参与的项目表。
 *
 * 列随视角变化：开发视角关心进度与待审查数，产品视角关心阶段与上线节奏。
 * 列定义写在数据里而不是复制一份表结构，减少两处不一致的机会。
 */
export function ProjectTable({
  rows,
  view,
}: {
  rows: ProjectRow[];
  view: "pm" | "dev" | "member";
}) {
  if (rows.length === 0) {
    return <EmptyState message="你还没有加入任何项目，等管理员把你加进项目后这里会出现数据" />;
  }

  const showProgress = view !== "pm";

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b text-left text-[11px] text-muted-foreground">
            <th className="py-2 pr-3 font-medium">项目</th>
            <th className="px-3 py-2 font-medium">阶段</th>
            <th className="px-3 py-2 font-medium">我的角色</th>
            {showProgress ? <th className="px-3 py-2 font-medium">任务进度</th> : null}
            <th className="px-3 py-2 font-medium">待审查</th>
            <th className="px-3 py-2 font-medium">状态</th>
            <th className="py-2 pl-3 text-right font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const risk = RISK_LABELS[row.risk] ?? DEFAULT_RISK;
            return (
              <tr className="border-b last:border-b-0 hover:bg-muted/40" key={row.id}>
                <td className="py-2.5 pr-3">
                  <div className="font-medium">{row.name}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">{row.key}</div>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">
                  {STAGE_LABELS[row.stage] ?? row.stage}
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">
                  {row.role ? (ROLE_LABELS[row.role] ?? row.role) : "—"}
                </td>
                {showProgress ? (
                  <td className="px-3 py-2.5">
                    <Progress done={row.doneTasks} total={row.totalTasks} />
                  </td>
                ) : null}
                <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                  {row.pendingReviews > 0 ? row.pendingReviews : "—"}
                </td>
                <td className="px-3 py-2.5">
                  <span className={cn("inline-flex items-center gap-1.5", risk.className)}>
                    <span className="size-1.5 rounded-full bg-current" />
                    {risk.text}
                  </span>
                </td>
                <td className="py-2.5 pl-3 text-right">
                  <a
                    className="rounded-md border px-2 py-1 text-[11px] transition-colors hover:bg-muted"
                    href={`/projects/${row.id}`}
                  >
                    查看
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
