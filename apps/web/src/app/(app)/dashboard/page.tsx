import { Badge } from "@/components/ui/badge";
import { ORG_ROLE_LABELS } from "@softfactory/core";
import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/server/session";
import { DashCard, KpiCard } from "@/features/dashboard/components/dash-card";
import { OutputTrend, TaskDistribution } from "@/features/dashboard/components/charts";
import { ProjectTable } from "@/features/dashboard/components/project-table";
import { TodoCard } from "@/features/dashboard/components/todo-card";
import { ViewSwitcher } from "@/features/dashboard/components/view-switcher";
import { buildKpis } from "@/features/dashboard/kpi";
import {
  VIEW_CONFIG,
  bucketByDay,
  changeRate,
  countSinceToday,
  toDistribution,
} from "@/features/dashboard/metrics";
import {
  loadAiOutput,
  loadProjects,
  loadTaskDistribution,
  loadTodos,
  projectRolesOf,
} from "@/features/dashboard/queries";
import { DASHBOARD_VIEWS, deriveView, parseView } from "@/features/dashboard/view";

export const metadata: Metadata = {
  title: "工作台 · AI 软件工厂",
};

function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 6) return "夜深了";
  if (hour < 12) return "早上好";
  if (hour < 18) return "下午好";
  return "晚上好";
}

/** 昨天 00:00 ～ 今天 00:00 之间的完成数。 */
function countYesterday(dates: readonly Date[], now: Date): number {
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(todayStart.getDate() - 1);
  return dates.filter(
    (date) => date.getTime() >= yesterdayStart.getTime() && date.getTime() < todayStart.getTime(),
  ).length;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const user = await requireUser("/dashboard");
  const params = await searchParams;

  const [roles, projects, todos, outputDates, distribution] = await Promise.all([
    projectRolesOf(user),
    loadProjects(user),
    loadTodos(user),
    loadAiOutput(user),
    loadTaskDistribution(user),
  ]);

  const view = parseView(params.view, deriveView(roles));
  const now = new Date();
  const buckets = bucketByDay(outputDates, 7, now);
  const todayCount = countSinceToday(outputDates, now);
  const yesterdayCount = countYesterday(outputDates, now);

  const clarifyCount = todos.filter((t) => t.kind === "clarify").length;
  const acceptCount = todos.filter((t) => t.kind === "accept").length;
  const taskCount = todos.filter((t) => t.kind === "task").length;

  const kpis = buildKpis({
    projectCount: projects.length,
    todayCount,
    yesterdayCount,
    delta: changeRate(todayCount, yesterdayCount),
    pendingReviews: projects.reduce((sum, p) => sum + p.pendingReviews, 0),
    blocked: projects.filter((p) => p.risk === "high").length,
    clarifyCount,
    acceptCount,
  });

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start gap-3">
        <div className="min-w-0">
          <h1 className="text-[19px] font-semibold tracking-tight">
            {greeting(now)}，{user.name ?? user.email}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
            <Badge variant="secondary">{ORG_ROLE_LABELS[user.orgRole]}</Badge>
            {user.department ? <span>{user.department}</span> : null}
            <span aria-hidden>·</span>
            <span>
              {view
                ? `${projects.length} 个项目 · ${taskCount} 项任务待办 · ${clarifyCount} 个需求待澄清`
                : "尚未加入任何项目"}
            </span>
          </p>
        </div>
        {view ? (
          <div className="ml-auto flex items-center gap-2">
            <Suspense fallback={null}>
              <ViewSwitcher available={DASHBOARD_VIEWS} current={view} />
            </Suspense>
          </div>
        ) : null}
      </header>

      {view ? (
        <DashboardBody
          buckets={buckets}
          delta={changeRate(todayCount, yesterdayCount)}
          distribution={toDistribution(distribution)}
          kpis={kpis}
          projects={projects}
          todos={todos}
          view={view}
        />
      ) : (
        <DashCard title="还没有项目">
          <p className="py-8 text-center text-[12px] text-muted-foreground">
            你的账号还没有被加入任何项目。联系组织管理员把你加进项目后，这里会显示你的任务、审查与项目进度。
          </p>
        </DashCard>
      )}
    </div>
  );
}

/** 有视角时的整页内容。拆出来只为让根组件保持线性结构。 */
function DashboardBody({
  view,
  projects,
  todos,
  buckets,
  distribution,
  kpis,
  delta,
}: {
  view: NonNullable<ReturnType<typeof parseView>>;
  projects: Awaited<ReturnType<typeof loadProjects>>;
  todos: Awaited<ReturnType<typeof loadTodos>>;
  buckets: ReturnType<typeof bucketByDay>;
  distribution: ReturnType<typeof toDistribution>;
  kpis: ReturnType<typeof buildKpis>;
  delta: number | null;
}) {
  const config = VIEW_CONFIG[view];
  const average =
    buckets.length === 0
      ? 0
      : Math.round(buckets.reduce((s, b) => s + b.value, 0) / buckets.length);

  return (
    <>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {config.kpis.map((key) => {
          const kpi = kpis[key];
          return (
            <KpiCard
              delta={kpi.delta}
              key={key}
              label={kpi.label}
              tone={kpi.tone}
              value={kpi.value}
            />
          );
        })}
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <DashCard
          action={<span className="text-[11px] text-muted-foreground">共 {todos.length} 项</span>}
          bodyClassName="px-4 py-2"
          title="待办与告警"
        >
          <TodoCard items={todos} tabs={config.todoTabs} />
        </DashCard>

        <div className="flex flex-col gap-4">
          <DashCard hint="近 7 天 · 完成任务数" title="AI 产出趋势">
            <OutputTrend buckets={buckets} />
            <p className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>日均 {average} 个任务</span>
              {delta === null ? (
                <span>昨日无完成</span>
              ) : (
                <span className={delta >= 0 ? "text-[var(--color-success)]" : ""}>
                  环比 {delta >= 0 ? "+" : ""}
                  {delta}%
                </span>
              )}
            </p>
          </DashCard>

          {config.charts.includes("distribution") ? (
            <DashCard hint="近 7 天" title="任务构成">
              {distribution.length === 0 ? (
                <p className="py-6 text-center text-[11px] text-muted-foreground">
                  近 7 天没有任务
                </p>
              ) : (
                <TaskDistribution rows={distribution} />
              )}
            </DashCard>
          ) : null}
        </div>
      </div>

      <DashCard
        action={
          <a className="text-[11px] text-muted-foreground hover:underline" href="/projects">
            全部项目 →
          </a>
        }
        bodyClassName="px-4 pb-1 pt-2"
        title="我参与的项目"
      >
        <ProjectTable rows={projects} view={view} />
      </DashCard>
    </>
  );
}
