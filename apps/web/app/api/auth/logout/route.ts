import { NextRequest, NextResponse } from "next/server";
import { USER_SESSION_COOKIE, getAuth0Config, isAuth0Configured } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { domain, clientId, baseUrl } = getAuth0Config(req.nextUrl.origin);
  const returnToParam = req.nextUrl.searchParams.get("returnTo") || "/";
  const safePath = returnToParam.startsWith("/") && !returnToParam.startsWith("//") ? returnToParam : "/";

  try {
    const safeReturnTo = new URL(safePath, baseUrl).toString();
    if (!isAuth0Configured() || !domain) {
      const response = NextResponse.redirect(safeReturnTo);
      response.cookies.delete(USER_SESSION_COOKIE);
      return response;
    }

    const logoutUrl = new URL(`https://${domain}/v2/logout`);
    logoutUrl.searchParams.set("client_id", clientId);
    logoutUrl.searchParams.set("returnTo", safeReturnTo);

    const response = NextResponse.redirect(logoutUrl);
    response.cookies.delete(USER_SESSION_COOKIE);
    return response;
  } catch (err) {
    console.error("[auth/logout] Failed to build Auth0 logout redirect:", err);
    const response = NextResponse.redirect(new URL(safePath, req.url));
    response.cookies.delete(USER_SESSION_COOKIE);
    return response;
  }
}
