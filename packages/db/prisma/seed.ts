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

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main(): Promise<void> {
  const org = await prisma.org.upsert({
    where: { slug: "demo" },
    update: {},
    create: { name: "Demo Org", slug: "demo" },
  });

  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: { tenantId: org.id, passwordHash: hashPassword("demo123") },
    create: {
      email: "demo@example.com",
      name: "Demo User",
      tenantId: org.id,
      passwordHash: hashPassword("demo123"),
    },
  });

  await prisma.orgMember.upsert({
    where: { orgId_userId: { orgId: org.id, userId: user.id } },
    update: { role: OrgRole.OWNER },
    create: { orgId: org.id, userId: user.id, role: OrgRole.OWNER },
  });

  const project = await prisma.project.upsert({
    where: { tenantId_key: { tenantId: org.id, key: "DEMO" } },
    update: {},
    create: {
      tenantId: org.id,
      name: "Demo Project",
      key: "DEMO",
      description: "Seed project for local development",
      type: "web",
      stage: "development",
      ownerId: user.id,
    },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: user.id } },
    update: { role: ProjectRole.OWNER },
    create: { projectId: project.id, userId: user.id, role: ProjectRole.OWNER },
  });

  const requirement = await prisma.requirement.upsert({
    where: {
      tenantId_projectId_code: {
        tenantId: org.id,
        projectId: project.id,
        code: "REQ-001",
      },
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
      ownerId: user.id,
      createdBy: user.id,
    },
  });

  await prisma.task.upsert({
    where: {
      tenantId_projectId_code: {
        tenantId: org.id,
        projectId: project.id,
        code: "TASK-001",
      },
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
      assigneeId: user.id,
      createdBy: user.id,
    },
  });

  console.log("Seed complete: demo org, user, project, requirement and task.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
