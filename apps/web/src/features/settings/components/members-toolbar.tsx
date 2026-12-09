"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORG_ROLE_LABELS, type OrgRole } from "@softfactory/core";
import type { MemberView } from "@/server/org-members";
import { Plus, Search } from "lucide-react";

export type StatusFilter = MemberView["status"] | "all";
export type RoleFilter = OrgRole | "all";

export const ORG_ROLES: OrgRole[] = ["owner", "admin", "member"];

export function filterMembers(
  members: MemberView[],
  keyword: string,
  role: RoleFilter,
  status: StatusFilter,
): MemberView[] {
  const needle = keyword.trim().toLowerCase();
  return members.filter((member) => {
    if (role !== "all" && member.orgRole !== role) return false;
    if (status !== "all" && member.status !== status) return false;
    if (!needle) return true;
    return [member.name, member.email ?? "", member.department ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
}

export function MembersToolbar({
  total,
  shown,
  query,
  onQueryChange,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  canManage,
  onInvite,
}: {
  total: number;
  shown: number;
  query: string;
  onQueryChange: (value: string) => void;
  roleFilter: RoleFilter;
  onRoleFilterChange: (value: RoleFilter) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
  canManage: boolean;
  onInvite: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
      <div>
        <h3 className="text-sm font-semibold">成员</h3>
        <p className="text-xs text-muted-foreground">
          共 {total} 人 · 显示 {shown} 人
        </p>
      </div>
      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="搜索成员"
            className="h-8 w-56 pl-7 text-xs"
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="搜索成员 / 邮箱 / 部门"
            type="search"
            value={query}
          />
        </div>
        <Select
          onValueChange={(value) => onRoleFilterChange(value as RoleFilter)}
          value={roleFilter}
        >
          <SelectTrigger aria-label="按角色筛选" className="h-8 w-32 text-xs" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部角色</SelectItem>
            {ORG_ROLES.map((role) => (
              <SelectItem key={role} value={role}>
                {ORG_ROLE_LABELS[role]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          onValueChange={(value) => onStatusFilterChange(value as StatusFilter)}
          value={statusFilter}
        >
          <SelectTrigger aria-label="按状态筛选" className="h-8 w-28 text-xs" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            <SelectItem value="active">启用</SelectItem>
            <SelectItem value="disabled">已禁用</SelectItem>
          </SelectContent>
        </Select>
        {canManage ? (
          <Button className="h-8 text-xs" onClick={onInvite} type="button">
            <Plus className="size-3.5" />
            邀请成员
          </Button>
        ) : null}
      </div>
    </div>
  );
}
