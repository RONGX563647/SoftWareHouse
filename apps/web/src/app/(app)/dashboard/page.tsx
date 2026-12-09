const kpis = [
  { label: "进行中项目", value: "12", hint: "本周 +2" },
  { label: "待审核", value: "8", hint: "需负责人处理" },
  { label: "待验收", value: "5", hint: "产物与需求" },
  { label: "阻塞项", value: "2", hint: "高风险" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted-foreground">工作台</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">研发概览</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          框架占位页面。后续接入项目、需求、任务、流水线与 AI 工作台数据。
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div className="rounded-lg border bg-card p-5 shadow-sm" key={kpi.label}>
            <p className="text-sm text-muted-foreground">{kpi.label}</p>
            <p className="mt-2 text-3xl font-semibold">{kpi.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{kpi.hint}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border bg-card p-6 shadow-sm">
        <h2 className="text-base font-semibold">下一步</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>接入 Keycloak OIDC 与 Auth.js 会话。</li>
          <li>配置数据库迁移与种子数据。</li>
          <li>按 P1 阶段实现项目、需求池与任务看板。</li>
          <li>按 P2 阶段接入知识库、RAG 与 Copilot。</li>
        </ul>
      </section>
    </div>
  );
}
