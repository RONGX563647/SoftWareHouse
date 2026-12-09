"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OrgRole } from "@softfactory/core";
import { MemberRow } from "@/features/settings/components/member-row";
import type { MemberView } from "@/server/org-members";

export function MembersTable({
  members,
  canManage,
  viewerRole,
  onChangeRole,
  onToggleStatus,
  onResetPassword,
  onRemove,
}: {
  members: MemberView[];
  canManage: boolean;
  viewerRole: OrgRole;
  onChangeRole: (userId: string, orgRole: OrgRole) => void;
  onToggleStatus: (member: MemberView) => void;
  onResetPassword: (member: MemberView) => void;
  onRemove: (member: MemberView) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>成员</TableHead>
          <TableHead>邮箱</TableHead>
          <TableHead>组织角色</TableHead>
          <TableHead>部门</TableHead>
          <TableHead>状态</TableHead>
          <TableHead>最近登录</TableHead>
          <TableHead>加入时间</TableHead>
          {canManage ? <TableHead className="text-right">操作</TableHead> : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.length === 0 ? (
          <TableRow>
            <TableCell
              className="py-10 text-center text-xs text-muted-foreground"
              colSpan={canManage ? 8 : 7}
            >
              没有符合条件的成员
            </TableCell>
          </TableRow>
        ) : (
          members.map((member) => (
            <MemberRow
              canManage={canManage}
              key={member.id}
              member={member}
              viewerRole={viewerRole}
              onChangeRole={onChangeRole}
              onRemove={onRemove}
              onResetPassword={onResetPassword}
              onToggleStatus={onToggleStatus}
            />
          ))
        )}
      </TableBody>
    </Table>
  );
}
