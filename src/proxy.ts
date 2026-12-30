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
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|favicon.svg|apple-icon.png|icon1.svg|icon2.png|icon-192.png|icon-512.png|icon-maskable-192.png|icon-maskable-512.png|manifest.webmanifest|sitemap.xml|robots.txt).*)",
  ],
};
