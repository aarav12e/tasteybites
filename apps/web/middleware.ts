import { NextRequest, NextResponse } from "next/server";

const DECOY_ADMIN_PREFIXES = [
  "/admin",
  "/dashboard",
  "/wp-admin",
  "/wp-login.php",
  "/administrator",
  "/cms",
  "/control-panel",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const adminPath = process.env.ADMIN_PATH;

  // Return 404 (never redirect) for common guessed admin URLs
  if (
    DECOY_ADMIN_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return NextResponse.rewrite(new URL("/__not-found-404", req.url), { status: 404 });
  }

  // Guard the configured hidden admin path
  if (adminPath && (pathname === `/${adminPath}` || pathname.startsWith(`/${adminPath}/`))) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|images/|favicon\\.ico|favicon\\.svg|icon\\.svg|favicon-96x96\\.png|apple-touch-icon\\.png|web-app-manifest-.*\\.png|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml).*)",
  ],
};
