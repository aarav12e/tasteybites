import { NextRequest, NextResponse } from "next/server";
import { USER_SESSION_COOKIE, getAuth0Config, isAuth0Configured } from "@/lib/auth-session";

export async function GET(req: NextRequest) {
  const { domain, clientId, baseUrl } = getAuth0Config();
  const returnToParam = req.nextUrl.searchParams.get("returnTo") || "/";
  const safeReturnTo =
    returnToParam.startsWith("/") && !returnToParam.startsWith("//")
      ? `${baseUrl}${returnToParam}`
      : baseUrl;

  if (!isAuth0Configured()) {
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
}
