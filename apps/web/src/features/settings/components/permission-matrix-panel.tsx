"use client";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ORG_ROLE_LABELS,
  PROJECT_ROLE_LABELS,
  getOrgPermissionMatrix,
  getProjectPermissionMatrix,
  type OrgRole,
  type ProjectRole,
} from "@softfactory/core";
import { useMemo } from "react";

const ORG_ROLES: OrgRole[] = ["owner", "admin", "member"];
const PROJECT_ROLES: ProjectRole[] = ["owner", "pm", "dev", "qa", "viewer"];

function MatrixCard({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-card">
      <div className="border-b px-4 py-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

function ActionCell({ label, action }: { label: string; action: string }) {
  return (
    <TableCell className="text-xs">
      {label}
      <span className="ml-2 text-[10px] text-muted-foreground">{action}</span>
    </TableCell>
  );
}

export function PermissionMatrixPanel() {
  const orgMatrix = useMemo(() => getOrgPermissionMatrix(), []);
  const projectMatrix = useMemo(() => getProjectPermissionMatrix(), []);

  return (
    <div className="space-y-4">
      <MatrixCard
        hint="表驱动定义于 packages/core/permissions，修改需评审技术文档 06 §5.3"
        title="组织权限"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>能力</TableHead>
              {ORG_ROLES.map((role) => (
                <TableHead className="w-24 text-center" key={role}>
                  {ORG_ROLE_LABELS[role]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orgMatrix.map((row) => (
              <TableRow key={row.action}>
                <ActionCell action={row.action} label={row.label} />
                {ORG_ROLES.map((role) => (
                  <TableCell className="text-center" key={role}>
                    <Checkbox
                      aria-label={`${row.label} · ${ORG_ROLE_LABELS[role]}`}
                      checked={row.roles[role]}
                      disabled
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </MatrixCard>

      <MatrixCard
        hint="组织所有者与管理员对所属组织的所有项目拥有全部权限（上表已覆盖）"
        title="项目角色权限"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>能力</TableHead>
              {PROJECT_ROLES.map((role) => (
                <TableHead className="w-20 text-center" key={role}>
                  {PROJECT_ROLE_LABELS[role]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {projectMatrix.map((row) => (
              <TableRow key={row.action}>
                <ActionCell action={row.action} label={row.label} />
                {PROJECT_ROLES.map((role) => (
                  <TableCell className="text-center" key={role}>
                    <Checkbox
                      aria-label={`${row.label} · ${PROJECT_ROLE_LABELS[role]}`}
                      checked={row.roles[role]}
                      disabled
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </MatrixCard>
    </div>
  );
}
