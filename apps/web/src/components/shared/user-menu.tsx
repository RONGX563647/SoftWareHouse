"use client";

import type { OrgRole } from "@softfactory/core";
import dynamic from "next/dynamic";
import { useState } from "react";

/**
 * 账号菜单面板按需加载。
 *
 * DropdownMenu + Dialog + next-auth 约 113KB，只有用户点击头像后才需要，
 * 放在首屏会让 /dashboard 的首屏 JS 超出体积预算（apps/ci/gates.config.json）。
 */
const UserMenuPanel = dynamic(
  () => import("@/components/shared/user-menu-panel").then((mod) => mod.UserMenuPanel),
  { ssr: false },
);

export interface UserMenuProps {
  name: string;
  email: string | null;
  orgRole: OrgRole;
  department: string | null;
  canManageMembers: boolean;
}

/** 中文取最后一个字，英文取首字母。 */
export function initials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  return /[\u4e00-\u9fa5]/.test(trimmed) ? trimmed.slice(-1) : trimmed.slice(0, 1).toUpperCase();
}

export function UserMenu(props: UserMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="账号菜单"
        className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        {initials(props.name)}
      </button>
      {open ? <UserMenuPanel {...props} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
