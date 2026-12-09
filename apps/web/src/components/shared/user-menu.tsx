"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ORG_ROLE_LABELS, type OrgRole } from "@softfactory/core";
import { LogOut, Settings, User } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signOutAuditAction } from "@/features/settings/actions";

interface UserMenuProps {
  name: string;
  email: string | null;
  orgRole: OrgRole;
  department: string | null;
  canManageMembers: boolean;
}

function initials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  // 中文取最后一个字，英文取首字母
  return /[\u4e00-\u9fa5]/.test(trimmed) ? trimmed.slice(-1) : trimmed.slice(0, 1).toUpperCase();
}

export function UserMenu({ name, email, orgRole, department, canManageMembers }: UserMenuProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      try {
        await signOutAuditAction();
      } finally {
        await signOut({ redirect: false });
        setConfirmOpen(false);
        router.replace("/login");
        router.refresh();
      }
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="账号菜单"
            className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
            type="button"
          >
            <Avatar className="size-8">
              <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="flex items-center gap-2.5 py-2">
            <Avatar className="size-8">
              <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0 leading-tight">
              <b className="block truncate text-sm font-medium">{name}</b>
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {ORG_ROLE_LABELS[orgRole]}
                {department ? ` · ${department}` : ""}
              </span>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard">
              <User className="size-4" />
              个人工作台
            </Link>
          </DropdownMenuItem>
          {canManageMembers ? (
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="size-4" />
                设置
              </Link>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
            onSelect={() => setConfirmOpen(true)}
          >
            <LogOut className="size-4" />
            退出登录
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog onOpenChange={setConfirmOpen} open={confirmOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>退出登录</DialogTitle>
            <DialogDescription>
              确认退出当前账号{email ? `（${email}）` : ""}？退出后将返回登录页。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                取消
              </Button>
            </DialogClose>
            <Button disabled={pending} onClick={handleLogout} type="button">
              {pending ? "正在退出…" : "确认退出"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
