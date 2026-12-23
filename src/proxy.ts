import { NextResponse, type NextRequest } from "next/server";
import { EXPIRED_SESSION_COOKIE_OPTIONS, SESSION_COOKIE, verifySessionToken } from "@/server/session-token";

const LOGIN_PATH = "/admin/login";

/**
 * Redirection optimiste vers la connexion si le jeton est absent, expiré ou falsifié.
 * Ne fait pas foi : chaque page, Server Action et Route Handler admin revérifie la session en base.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === LOGIN_PATH || pathname.startsWith(`${LOGIN_PATH}/`)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token && (await verifySessionToken(token))) {
    return NextResponse.next();
  }

  const loginUrl = new URL(LOGIN_PATH, request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  const response = NextResponse.redirect(loginUrl);
  if (token) response.cookies.set(SESSION_COOKIE, "", EXPIRED_SESSION_COOKIE_OPTIONS);
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
