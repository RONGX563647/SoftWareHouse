"use client";

import { ORG_ROLE_LABELS } from "@softfactory/core";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { signOutAuditAction } from "@/features/settings/actions";
import { initials, type UserMenuProps } from "@/components/shared/user-menu";

/**
 * 菜单面板本体：DropdownMenu + Dialog + next-auth 都在这里，
 * 由 user-menu.tsx 用 next/dynamic 懒加载，不进入首屏。
 */
export function UserMenuPanel({
  name,
  email,
  orgRole,
  department,
  canManageMembers,
  onClose,
}: UserMenuProps & { onClose: () => void }) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  // 点击外部与 Esc 关闭，替代 DropdownMenu 的交互语义。
  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (confirmOpen) return;
      if (!containerRef.current?.contains(event.target as Node)) onClose();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (confirmOpen) setConfirmOpen(false);
        else onClose();
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [confirmOpen, onClose]);

  function handleLogout() {
    startTransition(async () => {
      try {
        await signOutAuditAction();
      } finally {
        await signOut({ redirect: false });
        setConfirmOpen(false);
        onClose();
        router.replace("/login");
        router.refresh();
      }
    });
  }

  return (
    <div className="absolute right-0 top-10 z-50 w-60" ref={containerRef}>
      <div
        className="rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
        role="menu"
      >
        <div className="flex items-center gap-2.5 px-2 py-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {initials(name)}
          </span>
          <span className="min-w-0 leading-tight">
            <b className="block truncate text-sm font-medium">{name}</b>
            <span className="block truncate text-xs text-muted-foreground">
              {ORG_ROLE_LABELS[orgRole]}
              {department ? ` · ${department}` : ""}
            </span>
          </span>
        </div>
        <div className="my-1 h-px bg-border" />
        <Link
          className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
          href="/dashboard"
          onClick={onClose}
          role="menuitem"
        >
          个人工作台
        </Link>
        {canManageMembers ? (
          <Link
            className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            href="/settings"
            onClick={onClose}
            role="menuitem"
          >
            设置
          </Link>
        ) : null}
        <div className="my-1 h-px bg-border" />
        <button
          className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-destructive hover:bg-destructive/10"
          onClick={() => setConfirmOpen(true)}
          role="menuitem"
          type="button"
        >
          退出登录
        </button>
      </div>

      {confirmOpen ? (
        <LogoutConfirmDialog
          email={email}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleLogout}
          pending={pending}
        />
      ) : null}
    </div>
  );
}

function LogoutConfirmDialog({
  email,
  pending,
  onCancel,
  onConfirm,
}: {
  email: string | null;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !pending && onCancel()}
      role="presentation"
    >
      <div
        aria-labelledby="logout-title"
        aria-modal="true"
        className="w-full max-w-sm rounded-lg border bg-background p-5 shadow-lg"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <h2 className="text-base font-semibold" id="logout-title">
          退出登录
        </h2>
        <p className="mt-1.5 text-xs text-muted-foreground">
          确认退出当前账号{email ? `（${email}）` : ""}？退出后将返回登录页。
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
            disabled={pending}
            onClick={onCancel}
            type="button"
          >
            取消
          </button>
          <button
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            disabled={pending}
            onClick={onConfirm}
            type="button"
          >
            {pending ? "正在退出…" : "确认退出"}
          </button>
        </div>
      </div>
    </div>
  );
}
