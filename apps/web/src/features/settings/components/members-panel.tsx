"use client";

import {
  inviteMemberAction,
  removeMemberAction,
  resetMemberPasswordAction,
  setMemberStatusAction,
  updateMemberRoleAction,
  type ActionResult,
} from "@/features/settings/actions";
import {
  InviteMemberDialog,
  RemoveMemberDialog,
  ResetPasswordDialog,
} from "@/features/settings/components/member-dialogs";
import { MembersTable } from "@/features/settings/components/members-table";
import {
  MembersToolbar,
  filterMembers,
  type RoleFilter,
  type StatusFilter,
} from "@/features/settings/components/members-toolbar";
import type { MemberView } from "@/server/org-members";
import type { OrgRole } from "@softfactory/core";
import { useMemo, useState, useTransition } from "react";

function Feedback({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <div
      className={
        result.ok
          ? "rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
          : "rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
      }
      role={result.ok ? "status" : "alert"}
    >
      {result.message}
    </div>
  );
}

type Action = (formData: FormData) => Promise<ActionResult>;

export function MembersPanel({
  members,
  canManage,
  viewerRole,
}: {
  members: MemberView[];
  canManage: boolean;
  /** 当前登录账号的组织角色，用于前端隐藏改不动的行 */
  viewerRole: OrgRole;
}) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState<MemberView | null>(null);
  const [removeTarget, setRemoveTarget] = useState<MemberView | null>(null);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(
    () => filterMembers(members, query, roleFilter, statusFilter),
    [members, query, roleFilter, statusFilter],
  );

  function run(action: Action, formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const result = await action(formData);
      setFeedback(result);
      if (result.ok) {
        setInviteOpen(false);
        setResetTarget(null);
        setRemoveTarget(null);
      }
    });
  }

  function submitWithId(action: Action, userId: string, extra?: Record<string, string>) {
    const formData = new FormData();
    formData.set("userId", userId);
    for (const [key, value] of Object.entries(extra ?? {})) formData.set(key, value);
    run(action, formData);
  }

  const dialogFeedback = feedback && !feedback.ok ? (feedback.message ?? "操作失败") : null;

  return (
    <div className="space-y-4">
      <Feedback result={feedback} />

      <div className="rounded-lg border bg-card">
        <MembersToolbar
          canManage={canManage}
          onInvite={() => setInviteOpen(true)}
          onQueryChange={setQuery}
          onRoleFilterChange={setRoleFilter}
          onStatusFilterChange={setStatusFilter}
          query={query}
          roleFilter={roleFilter}
          shown={filtered.length}
          statusFilter={statusFilter}
          total={members.length}
        />
        <div className="overflow-x-auto">
          <MembersTable
            canManage={canManage}
            members={filtered}
            viewerRole={viewerRole}
            onChangeRole={(userId, orgRole) =>
              submitWithId(updateMemberRoleAction, userId, { orgRole })
            }
            onRemove={setRemoveTarget}
            onResetPassword={setResetTarget}
            onToggleStatus={(member) =>
              submitWithId(setMemberStatusAction, member.id, {
                status: member.status === "active" ? "disabled" : "active",
              })
            }
          />
        </div>
      </div>

      <InviteMemberDialog
        feedback={dialogFeedback}
        onOpenChange={setInviteOpen}
        onSubmit={(formData) => run(inviteMemberAction, formData)}
        open={inviteOpen}
        pending={pending}
      />
      <ResetPasswordDialog
        feedback={dialogFeedback}
        memberName={resetTarget?.name ?? null}
        onOpenChange={(open) => !open && setResetTarget(null)}
        onSubmit={(formData) => run(resetMemberPasswordAction, formData)}
        pending={pending}
        userId={resetTarget?.id ?? null}
      />
      <RemoveMemberDialog
        member={removeTarget}
        onConfirm={() => removeTarget && submitWithId(removeMemberAction, removeTarget.id)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        pending={pending}
      />
    </div>
  );
}
