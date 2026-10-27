import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const isLoginPage = request.nextUrl.pathname === "/login";

  if (sessionCookie && isLoginPage) return NextResponse.redirect(new URL("/", request.url));

  if (!sessionCookie && !isLoginPage) return NextResponse.redirect(new URL("/login", request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
};
