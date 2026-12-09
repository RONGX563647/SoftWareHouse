"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TableCell, TableRow } from "@/components/ui/table";
import { ORG_ROLE_LABELS, canAssignRole, canManageRole, type OrgRole } from "@softfactory/core";
import { MemberStatusBadge } from "@/features/settings/components/member-dialogs";
import type { MemberView } from "@/server/org-members";

const ORG_ROLES: OrgRole[] = ["owner", "admin", "member"];

function initials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  return /[\u4e00-\u9fa5]/.test(trimmed) ? trimmed.slice(-1) : trimmed.slice(0, 1).toUpperCase();
}

function formatDate(value: Date | string | null): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

interface MemberRowProps {
  member: MemberView;
  canManage: boolean;
  /** 当前登录账号的角色，用于判断该行是否可编辑（后端仍会再校验） */
  viewerRole: OrgRole;
  onChangeRole: (userId: string, orgRole: OrgRole) => void;
  onToggleStatus: (member: MemberView) => void;
  onResetPassword: (member: MemberView) => void;
  onRemove: (member: MemberView) => void;
}

export function MemberRow({
  member,
  canManage,
  viewerRole,
  onChangeRole,
  onToggleStatus,
  onResetPassword,
  onRemove,
}: MemberRowProps) {
  // 层级：不能动同级或更高角色，也不能操作自己
  const editable = canManage && !member.isSelf && canManageRole(viewerRole, member.orgRole);
  // 角色下拉里只列出自己有权授予的选项，避免选中后被后端拒绝
  const assignableRoles = ORG_ROLES.filter((role) => canAssignRole(viewerRole, role));

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
            {initials(member.name)}
          </span>
          <span className="min-w-0">
            <b className="block truncate text-xs font-medium">{member.name}</b>
            {member.isSelf ? (
              <span className="text-[10px] text-muted-foreground">当前账号</span>
            ) : null}
          </span>
        </div>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">{member.email ?? "—"}</TableCell>
      <TableCell>
        {editable ? (
          <Select
            onValueChange={(value) => onChangeRole(member.id, value as OrgRole)}
            value={member.orgRole}
          >
            <SelectTrigger className="h-7 w-28 text-xs" size="sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {assignableRoles.map((role) => (
                <SelectItem key={role} value={role}>
                  {ORG_ROLE_LABELS[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <span className="text-xs">{ORG_ROLE_LABELS[member.orgRole]}</span>
        )}
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">{member.department ?? "—"}</TableCell>
      <TableCell>
        <MemberStatusBadge status={member.status} />
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {formatDate(member.lastLoginAt)}
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">{formatDate(member.joinedAt)}</TableCell>
      {canManage ? (
        <TableCell className="text-right">
          <div className="flex justify-end gap-1.5">
            <Button
              className="h-7 px-2 text-[11px]"
              onClick={() => onResetPassword(member)}
              size="sm"
              type="button"
              variant="outline"
            >
              重置密码
            </Button>
            {editable ? (
              <>
                <Button
                  className="h-7 px-2 text-[11px]"
                  onClick={() => onToggleStatus(member)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {member.status === "active" ? "禁用" : "启用"}
                </Button>
                <Button
                  className="h-7 px-2 text-[11px] text-destructive hover:text-destructive"
                  onClick={() => onRemove(member)}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  移除
                </Button>
              </>
            ) : null}
          </div>
        </TableCell>
      ) : null}
    </TableRow>
  );
}
