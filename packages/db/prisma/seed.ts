import { randomBytes, scryptSync } from "node:crypto";
import {
  OrgRole,
  PrismaClient,
  Priority,
  ProjectRole,
  RequirementStatus,
  TaskStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

/** 与 apps/web/src/server/password.ts 保持同一格式：salt:derivedKey（scrypt, 64 字节） */
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

interface SeedMember {
  email: string;
  name: string;
  department: string;
  orgRole: OrgRole;
  password: string;
  projectRole?: ProjectRole;
}

/**
 * 演示团队：覆盖 owner / admin / member 三种组织角色与 5 种项目角色，
 * 便于本地验证权限矩阵与设置页。
 */
const MEMBERS: SeedMember[] = [
  {
    email: "owner@softfactory.dev",
    name: "张明",
    department: "研发中心",
    orgRole: OrgRole.OWNER,
    password: "Owner12345",
    projectRole: ProjectRole.OWNER,
  },
  {
    email: "admin@softfactory.dev",
    name: "李娜",
    department: "研发中心",
    orgRole: OrgRole.ADMIN,
    password: "Admin12345",
    projectRole: ProjectRole.PM,
  },
  {
    email: "dev@softfactory.dev",
    name: "王磊",
    department: "前端组",
    orgRole: OrgRole.MEMBER,
    password: "Dev1234567",
    projectRole: ProjectRole.DEV,
  },
  {
    email: "qa@softfactory.dev",
    name: "陈涛",
    department: "测试组",
    orgRole: OrgRole.MEMBER,
    password: "Qa1234567",
    projectRole: ProjectRole.QA,
  },
  {
    email: "viewer@softfactory.dev",
    name: "赵磊",
    department: "运营",
    orgRole: OrgRole.MEMBER,
    password: "Viewer12345",
    projectRole: ProjectRole.VIEWER,
  },
  {
    email: "disabled@softfactory.dev",
    name: "前实习生",
    department: "研发中心",
    orgRole: OrgRole.MEMBER,
    password: "Disabled12345",
  },
];

async function main(): Promise<void> {
  const org = await prisma.org.upsert({
    where: { slug: "softfactory" },
    update: {},
    create: { name: "AI 软件工厂", slug: "softfactory" },
  });

  let ownerId = "";

  for (const member of MEMBERS) {
    const passwordHash = hashPassword(member.password);
    const user = await prisma.user.upsert({
      where: { email: member.email },
      update: {
        tenantId: org.id,
        name: member.name,
        department: member.department,
        passwordHash,
        deletedAt: null,
        status: member.email === "disabled@softfactory.dev" ? "disabled" : "active",
      },
      create: {
        email: member.email,
        name: member.name,
        department: member.department,
        tenantId: org.id,
        passwordHash,
        status: member.email === "disabled@softfactory.dev" ? "disabled" : "active",
      },
    });

    if (member.orgRole === OrgRole.OWNER) ownerId = user.id;

    await prisma.orgMember.upsert({
      where: { orgId_userId: { orgId: org.id, userId: user.id } },
      update: { role: member.orgRole },
      create: { orgId: org.id, userId: user.id, role: member.orgRole },
    });
  }

  /**
   * 演示项目集。字段与原型工作台对齐：类型、阶段、风险决定了工作台表格里
   * 「阶段」「状态」两列的显示，也让三种视角各自有内容可看。
   */
  const PROJECTS = [
    { key: "CRM", name: "企业级 CRM 重构", type: "web", stage: "development", risk: "normal" },
    { key: "TICKET", name: "智能客服工单系统", type: "internal", stage: "review", risk: "watch" },
    { key: "SHOP", name: "移动端电商小程序", type: "mini", stage: "clarify", risk: "watch" },
    { key: "REPORT", name: "数据中台报表", type: "data", stage: "testing", risk: "high" },
    { key: "OA", name: "内部 OA 审批流", type: "internal", stage: "deployed", risk: "normal" },
  ] as const;

  const projectIds = new Map<string, string>();
  for (const item of PROJECTS) {
    const created = await prisma.project.upsert({
      where: { tenantId_key: { tenantId: org.id, key: item.key } },
      update: { stage: item.stage, risk: item.risk, type: item.type },
      create: {
        tenantId: org.id,
        name: item.name,
        key: item.key,
        description: `${item.name} 演示项目`,
        type: item.type,
        stage: item.stage,
        risk: item.risk,
        ownerId,
      },
    });
    projectIds.set(item.key, created.id);
  }

  // 旧版 seed 建过 key=DEMO 的项目，它不在当前演示集里。
  // 留着会让项目列表多一条无意义的"演示项目"，也让成员关系出现重复角色。
  await prisma.project.deleteMany({
    where: { tenantId: org.id, key: { notIn: PROJECTS.map((item) => item.key) } },
  });

  const userIds = new Map<string, string>();
  for (const member of MEMBERS) {
    const user = await prisma.user.findUnique({
      where: { email: member.email },
      select: { id: true },
    });
    if (user) userIds.set(member.email, user.id);
  }

  /**
   * 项目成员按项目顺序一一对应角色，用来验证"视角由项目角色推导"：
   * owner 全是 owner（推 product），admin 前两个 pm，dev 前三个 dev，
   * qa 前两个 qa，viewer 全部 viewer。
   */
  const memberships: Record<string, ProjectRole[]> = {
    "owner@softfactory.dev": [
      ProjectRole.OWNER,
      ProjectRole.OWNER,
      ProjectRole.OWNER,
      ProjectRole.OWNER,
      ProjectRole.OWNER,
    ],
    "admin@softfactory.dev": [
      ProjectRole.PM,
      ProjectRole.PM,
      ProjectRole.VIEWER,
      ProjectRole.VIEWER,
      ProjectRole.VIEWER,
    ],
    "dev@softfactory.dev": [
      ProjectRole.DEV,
      ProjectRole.DEV,
      ProjectRole.DEV,
      ProjectRole.VIEWER,
      ProjectRole.VIEWER,
    ],
    "qa@softfactory.dev": [
      ProjectRole.QA,
      ProjectRole.QA,
      ProjectRole.VIEWER,
      ProjectRole.QA,
      ProjectRole.VIEWER,
    ],
    "viewer@softfactory.dev": [
      ProjectRole.VIEWER,
      ProjectRole.VIEWER,
      ProjectRole.VIEWER,
      ProjectRole.VIEWER,
      ProjectRole.VIEWER,
    ],
  };

  const orderedProjects = [...projectIds.values()];
  for (const [email, roles] of Object.entries(memberships)) {
    const userId = userIds.get(email);
    if (!userId) continue;
    for (let i = 0; i < orderedProjects.length && i < roles.length; i += 1) {
      const projectId = orderedProjects[i];
      const role = roles[i];
      // 两个值来自同长度的数组下标，理论上都存在；显式判空满足
      // noUncheckedIndexedAccess，同时避免将来改数组长度后静默写错数据。
      if (!projectId || !role) continue;
      await prisma.projectMember.upsert({
        where: { projectId_userId: { projectId, userId } },
        update: { role },
        create: { projectId, userId, role },
      });
    }
  }

  const devUserId = userIds.get("dev@softfactory.dev") ?? ownerId;
  const pmUserId = userIds.get("admin@softfactory.dev") ?? ownerId;

  /**
   * 需求：一部分停在 CLARIFYING（产品视角的待澄清），
   * 一部分已验收，让 KPI 与页签都有真实计数。
   */
  const requirements = [
    {
      project: "CRM",
      code: "REQ-101",
      title: "客户列表支持自定义列",
      status: RequirementStatus.CLARIFIED,
      priority: Priority.P1,
    },
    {
      project: "CRM",
      code: "REQ-102",
      title: "客户去重规则待确认",
      status: RequirementStatus.CLARIFYING,
      priority: Priority.P0,
    },
    {
      project: "TICKET",
      code: "REQ-201",
      title: "工单 SLA 计时是否需要",
      status: RequirementStatus.CLARIFYING,
      priority: Priority.P1,
    },
    {
      project: "SHOP",
      code: "REQ-301",
      title: "收货地址校验规则",
      status: RequirementStatus.CLARIFYING,
      priority: Priority.P0,
    },
    {
      project: "REPORT",
      code: "REQ-401",
      title: "报表导出异步队列",
      status: RequirementStatus.IN_PROGRESS,
      priority: Priority.P1,
    },
    {
      project: "OA",
      code: "REQ-501",
      title: "审批节点权限校验",
      status: RequirementStatus.ACCEPTED,
      priority: Priority.P1,
    },
  ] as const;

  const requirementIds = new Map<string, string>();
  for (const item of requirements) {
    const projectId = projectIds.get(item.project);
    if (!projectId) continue;
    const created = await prisma.requirement.upsert({
      where: { tenantId_projectId_code: { tenantId: org.id, projectId, code: item.code } },
      update: { status: item.status, priority: item.priority },
      create: {
        tenantId: org.id,
        projectId,
        code: item.code,
        title: item.title,
        description: `${item.title}（演示数据）`,
        status: item.status,
        priority: item.priority,
        ownerId: pmUserId,
        source: "内部提出",
        createdBy: ownerId,
      },
    });
    requirementIds.set(item.code, created.id);
  }

  /**
   * 任务：状态覆盖 TODO / REVIEW / AI_RUNNING / DONE。
   * DONE 的 updatedAt 分散在最近 7 天，产出趋势图才有真实形状。
   */
  const tasks = [
    {
      project: "CRM",
      code: "TASK-101",
      title: "实现客户列表 REST API",
      status: TaskStatus.TODO,
      priority: Priority.P0,
      req: "REQ-101",
      daysAgo: 0,
    },
    {
      project: "CRM",
      code: "TASK-102",
      title: "客户详情页组件",
      status: TaskStatus.REVIEW,
      priority: Priority.P1,
      req: "REQ-101",
      daysAgo: 0,
    },
    {
      project: "CRM",
      code: "TASK-103",
      title: "客户导入字段映射",
      status: TaskStatus.DONE,
      priority: Priority.P1,
      req: "REQ-101",
      daysAgo: 1,
    },
    {
      project: "TICKET",
      code: "TASK-201",
      title: "工单列表分页性能优化",
      status: TaskStatus.DONE,
      priority: Priority.P1,
      req: "REQ-201",
      daysAgo: 1,
    },
    {
      project: "TICKET",
      code: "TASK-202",
      title: "SLA 计时器实现",
      status: TaskStatus.TODO,
      priority: Priority.P2,
      req: "REQ-201",
      daysAgo: 2,
    },
    {
      project: "SHOP",
      code: "TASK-301",
      title: "收货地址表单校验",
      status: TaskStatus.DONE,
      priority: Priority.P0,
      req: "REQ-301",
      daysAgo: 3,
    },
    {
      project: "SHOP",
      code: "TASK-302",
      title: "购物车状态同步",
      status: TaskStatus.REVIEW,
      priority: Priority.P1,
      req: "REQ-301",
      daysAgo: 2,
    },
    {
      project: "REPORT",
      code: "TASK-401",
      title: "报表导出异步任务队列",
      status: TaskStatus.DONE,
      priority: Priority.P1,
      req: "REQ-401",
      daysAgo: 4,
    },
    {
      project: "REPORT",
      code: "TASK-402",
      title: "报表缓存层重构",
      status: TaskStatus.AI_RUNNING,
      priority: Priority.P1,
      req: "REQ-401",
      daysAgo: 0,
    },
    {
      project: "OA",
      code: "TASK-501",
      title: "审批节点权限校验",
      status: TaskStatus.DONE,
      priority: Priority.P1,
      req: "REQ-501",
      daysAgo: 5,
    },
    {
      project: "OA",
      code: "TASK-502",
      title: "审批流会签支持",
      status: TaskStatus.DONE,
      priority: Priority.P2,
      req: "REQ-501",
      daysAgo: 6,
    },
  ] as const;

  for (const item of tasks) {
    const projectId = projectIds.get(item.project);
    if (!projectId) continue;
    const updatedAt = new Date();
    updatedAt.setDate(updatedAt.getDate() - item.daysAgo);
    updatedAt.setHours(10, 0, 0, 0);

    await prisma.task.upsert({
      where: { tenantId_projectId_code: { tenantId: org.id, projectId, code: item.code } },
      update: { status: item.status, updatedAt },
      create: {
        tenantId: org.id,
        projectId,
        requirementId: requirementIds.get(item.req) ?? null,
        code: item.code,
        title: item.title,
        status: item.status,
        priority: item.priority,
        assigneeId: devUserId,
        createdBy: ownerId,
        updatedAt,
      },
    });
  }

  /** 产物：留在 PENDING_ACCEPTANCE 供产品视角「待验收」使用。 */
  const artifacts = [
    { project: "TICKET", name: "登录页交互稿", type: "prototype", status: "PENDING_ACCEPTANCE" },
    { project: "SHOP", name: "商品详情页原型", type: "prototype", status: "PENDING_ACCEPTANCE" },
    {
      project: "REPORT",
      name: "报表看板交互原型",
      type: "prototype",
      status: "PENDING_ACCEPTANCE",
    },
    { project: "CRM", name: "客户模块接口文档", type: "doc", status: "ACCEPTED" },
  ] as const;

  for (const item of artifacts) {
    const projectId = projectIds.get(item.project);
    if (!projectId) continue;
    const existing = await prisma.artifact.findFirst({
      where: { tenantId: org.id, projectId, name: item.name },
      select: { id: true },
    });
    if (existing) {
      await prisma.artifact.update({ where: { id: existing.id }, data: { status: item.status } });
      continue;
    }
    await prisma.artifact.create({
      data: {
        tenantId: org.id,
        projectId,
        name: item.name,
        type: item.type,
        status: item.status,
        submittedBy: devUserId,
      },
    });
  }

  /** 发布记录：一条 FAILED 让开发视角的「流水线」页签有内容。 */
  const releases = [
    {
      project: "REPORT",
      version: "v1.4.0",
      env: "production",
      status: "FAILED",
      notes: "缺少环境变量 DB_URL",
    },
    { project: "CRM", version: "v1.3.0", env: "staging", status: "DEPLOYED", notes: "常规发布" },
  ] as const;

  for (const item of releases) {
    const projectId = projectIds.get(item.project);
    if (!projectId) continue;
    const existing = await prisma.release.findFirst({
      where: { tenantId: org.id, projectId, version: item.version },
      select: { id: true },
    });
    if (existing) continue;
    await prisma.release.create({
      data: {
        tenantId: org.id,
        projectId,
        version: item.version,
        environment: item.env,
        status: item.status,
        notes: item.notes,
        createdBy: ownerId,
      },
    });
  }

  console.log(
    [
      "Seed complete.",
      `组织: ${org.name} (${org.slug})`,
      "账号（密码见 packages/db/prisma/seed.ts）:",
      ...MEMBERS.map((m) => `  - ${m.email} · ${m.name} · ${m.orgRole}`),
    ].join("\n"),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
