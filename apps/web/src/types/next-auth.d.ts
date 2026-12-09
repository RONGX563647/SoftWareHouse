import type { OrgRole } from "@softfactory/core";
import type { DefaultSession } from "next-auth";

/**
 * Auth.js v5 的 `User` / `Session` / `JWT` 定义在 `@auth/core`，
 * `next-auth` 只是再导出，因此扩展点必须指向 `@auth/core/*`。
 */
declare module "@auth/core/types" {
  interface Session {
    user: {
      id: string;
      tenantId: string | null;
      orgRole: OrgRole;
      department: string | null;
      tokenVersion: number;
    } & DefaultSession["user"];
  }

  interface User {
    tenantId?: string | null;
    orgRole?: OrgRole;
    department?: string | null;
    tokenVersion?: number;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    uid?: string;
    tenantId?: string | null;
    orgRole?: OrgRole;
    department?: string | null;
    tokenVersion?: number;
  }
}
