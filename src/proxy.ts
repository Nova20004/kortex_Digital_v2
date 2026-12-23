import { NextResponse, type NextRequest } from "next/server";
import { resolvePublicPath } from "@/i18n/config";
import { EXPIRED_SESSION_COOKIE_OPTIONS, SESSION_COOKIE, verifySessionToken } from "@/server/session-token";

const LOGIN_PATH = "/admin/login";

/**
 * Redirection optimiste vers la connexion si le jeton est absent, expiré ou falsifié.
 * Ne fait pas foi : chaque page, Server Action et Route Handler admin revérifie la session en base.
 */
async function guardAdmin(request: NextRequest) {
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

/** Pages publiques : français sans préfixe, anglais sous `/en`, servis par `src/app/[lang]`. */
function routeLocale(request: NextRequest) {
  const resolved = resolvePublicPath(request.nextUrl.pathname);
  const url = request.nextUrl.clone();
  if (resolved.kind === "redirect") {
    url.pathname = resolved.to;
    return NextResponse.redirect(url, 308);
  }
  url.pathname = resolved.internal === "/" ? `/${resolved.locale}` : `/${resolved.locale}${resolved.internal}`;
  return NextResponse.rewrite(url);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/")) {
    return guardAdmin(request);
  }
  return routeLocale(request);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    // Pages publiques : ni API, ni fichiers statiques, ni routes de métadonnées.
    "/((?!api|admin|_next|opengraph-image|.*\\..*).*)",
  ],
};
