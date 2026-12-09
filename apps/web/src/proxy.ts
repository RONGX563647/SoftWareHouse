import NextAuth from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "@/server/auth.config";
import { sanitizeReturnTo } from "@/server/redirect";

// `proxy.ts` 只做轻量登录判断：不查数据库、不解析租户、不判断项目权限。
const { auth } = NextAuth(authConfig);

const PUBLIC_PREFIXES = ["/login", "/api/auth", "/api/health", "/api/public"];

const PUBLIC_FILES = ["/favicon.ico", "/robots.txt"];

function isPublic(pathname: string): boolean {
  if (PUBLIC_FILES.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  const isLoggedIn = Boolean(request.auth);

  // 已登录访问登录页 → 直接回工作台（需求文档 §5.4）
  if (pathname === "/login" || pathname === "/") {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
    }
    return withPathname(request);
  }

  if (isPublic(pathname)) return withPathname(request);

  // 未登录 → /login?returnTo=<原路径>；returnTo 经过白名单清洗
  if (!isLoggedIn) {
    const returnTo = sanitizeReturnTo(`${pathname}${search}`);
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(loginUrl);
  }

  return withPathname(request);
});

/** 把当前路径透传给 RSC，供 requireUser() 生成合法 returnTo。 */
function withPathname(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  // 顺带补齐安全响应头（技术文档 09 §2.7）
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "same-origin");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

export type ProxyRequest = NextRequest;
