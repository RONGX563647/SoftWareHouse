import type { NextAuthConfig } from "next-auth";

export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

/**
 * 与数据库解耦的认证配置：供 `proxy.ts` 等轻量场景复用（不引入 Prisma）。
 * 完整的 provider 定义在 `auth.ts` 中扩展本配置。
 */
export const authConfig = {
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  pages: { signIn: "/login", error: "/login" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.tenantId = user.tenantId ?? null;
        token.orgRole = user.orgRole ?? "member";
        token.department = user.department ?? null;
        token.tokenVersion = user.tokenVersion ?? 0;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && typeof token.uid === "string") {
        session.user.id = token.uid;
        session.user.tenantId = token.tenantId ?? null;
        session.user.orgRole = token.orgRole ?? "member";
        session.user.department = token.department ?? null;
        session.user.tokenVersion = token.tokenVersion ?? 0;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
