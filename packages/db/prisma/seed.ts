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

  const project = await prisma.project.upsert({
    where: { tenantId_key: { tenantId: org.id, key: "DEMO" } },
    update: {},
    create: {
      tenantId: org.id,
      name: "企业级 CRM 重构",
      key: "DEMO",
      description: "本地开发演示项目",
      type: "web",
      stage: "development",
      ownerId,
    },
  });

  for (const member of MEMBERS) {
    if (!member.projectRole) continue;
    const user = await prisma.user.findUnique({ where: { email: member.email } });
    if (!user) continue;
    await prisma.projectMember.upsert({
      where: { projectId_userId: { projectId: project.id, userId: user.id } },
      update: { role: member.projectRole },
      create: { projectId: project.id, userId: user.id, role: member.projectRole },
    });
  }

  const requirement = await prisma.requirement.upsert({
    where: {
      tenantId_projectId_code: { tenantId: org.id, projectId: project.id, code: "REQ-001" },
    },
    update: {},
    create: {
      tenantId: org.id,
      projectId: project.id,
      code: "REQ-001",
      title: "示例需求：初始化项目工作台",
      description: "用于本地开发的示例需求。",
      status: RequirementStatus.CLARIFIED,
      priority: Priority.P1,
      ownerId,
      createdBy: ownerId,
    },
  });

  await prisma.task.upsert({
    where: {
      tenantId_projectId_code: { tenantId: org.id, projectId: project.id, code: "TASK-001" },
    },
    update: {},
    create: {
      tenantId: org.id,
      projectId: project.id,
      requirementId: requirement.id,
      code: "TASK-001",
      title: "示例任务：完成工作台骨架",
      status: TaskStatus.TODO,
      priority: Priority.P1,
      assigneeId: ownerId,
      createdBy: ownerId,
    },
  });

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
