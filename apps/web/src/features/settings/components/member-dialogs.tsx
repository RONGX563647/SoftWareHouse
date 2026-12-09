"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORG_ROLE_LABELS, type OrgRole } from "@softfactory/core";
import { Loader2 } from "lucide-react";
import { useState } from "react";

const ORG_ROLES: OrgRole[] = ["owner", "admin", "member"];

const PASSWORD_HINT = "至少 8 位，含字母与数字";

export function InviteMemberDialog({
  open,
  onOpenChange,
  onSubmit,
  pending,
  feedback,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (formData: FormData) => void;
  pending: boolean;
  feedback: string | null;
}) {
  const [orgRole, setOrgRole] = useState<OrgRole>("member");

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>邀请成员</DialogTitle>
          <DialogDescription>
            为成员创建初始密码并开通账号；首版不发送邮件，请线下告知初始密码。
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            formData.set("orgRole", orgRole);
            onSubmit(formData);
          }}
        >
          <div className="space-y-1.5">
            <Label className="text-xs" htmlFor="invite-name">
              姓名
            </Label>
            <Input id="invite-name" name="name" placeholder="张明" required />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs" htmlFor="invite-email">
              邮箱（登录账号）
            </Label>
            <Input
              id="invite-email"
              name="email"
              placeholder="name@company.com"
              required
              type="email"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs" htmlFor="invite-department">
                部门
              </Label>
              <Input id="invite-department" name="department" placeholder="研发中心" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">组织角色</Label>
              <Select onValueChange={(value) => setOrgRole(value as OrgRole)} value={orgRole}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORG_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {ORG_ROLE_LABELS[role]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs" htmlFor="invite-password">
              初始密码
            </Label>
            <Input
              autoComplete="new-password"
              id="invite-password"
              name="password"
              placeholder={PASSWORD_HINT}
              required
              type="password"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                取消
              </Button>
            </DialogClose>
            <Button disabled={pending} type="submit">
              {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
              创建成员
            </Button>
          </DialogFooter>
          {feedback ? <p className="text-xs text-destructive">{feedback}</p> : null}
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ResetPasswordDialog({
  memberName,
  userId,
  onOpenChange,
  onSubmit,
  pending,
  feedback,
}: {
  memberName: string | null;
  userId: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (formData: FormData) => void;
  pending: boolean;
  feedback: string | null;
}) {
  return (
    <Dialog onOpenChange={onOpenChange} open={Boolean(userId)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>重置密码</DialogTitle>
          <DialogDescription>
            为「{memberName}」设置新密码，重置后该成员的旧会话立即失效。
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!userId) return;
            const formData = new FormData(event.currentTarget);
            formData.set("userId", userId);
            onSubmit(formData);
          }}
        >
          <div className="space-y-1.5">
            <Label className="text-xs" htmlFor="reset-password">
              新密码
            </Label>
            <Input
              autoComplete="new-password"
              id="reset-password"
              name="password"
              placeholder={PASSWORD_HINT}
              required
              type="password"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                取消
              </Button>
            </DialogClose>
            <Button disabled={pending} type="submit">
              {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
              确认重置
            </Button>
          </DialogFooter>
          {feedback ? <p className="text-xs text-destructive">{feedback}</p> : null}
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RemoveMemberDialog({
  member,
  onOpenChange,
  onConfirm,
  pending,
}: {
  member: { id: string; name: string } | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  pending: boolean;
}) {
  return (
    <Dialog onOpenChange={onOpenChange} open={Boolean(member)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>移除成员</DialogTitle>
          <DialogDescription>
            确认移除「{member?.name}」？移除后该账号将无法登录，历史记录保留。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} type="button" variant="outline">
            取消
          </Button>
          <Button disabled={pending} onClick={onConfirm} type="button" variant="destructive">
            {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
            确认移除
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function MemberStatusBadge({ status }: { status: "active" | "disabled" }) {
  return (
    <Badge variant={status === "active" ? "default" : "outline"}>
      {status === "active" ? "启用" : "已禁用"}
    </Badge>
  );
}
