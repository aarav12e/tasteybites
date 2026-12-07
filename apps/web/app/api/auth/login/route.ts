import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE,
  encryptSessionPayload,
  getAuth0Config,
  isAuth0Configured,
} from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!isAuth0Configured()) {
    return NextResponse.redirect(new URL("/account?authError=auth0_not_configured", req.url));
  }

  try {
    const { domain, clientId, baseUrl, sessionSecret } = getAuth0Config(req.nextUrl.origin);
    const returnToParam = req.nextUrl.searchParams.get("returnTo") || "/account";
    const returnTo =
      returnToParam.startsWith("/") && !returnToParam.startsWith("//") ? returnToParam : "/account";
    const provider = req.nextUrl.searchParams.get("provider");
    const mode = req.nextUrl.searchParams.get("mode");

    const state = crypto.randomBytes(24).toString("hex");
    let authorizeUrl: URL;
    try {
      authorizeUrl = new URL(`https://${domain}/authorize`);
    } catch {
      throw new Error(
        "Invalid AUTH0_DOMAIN in Vercel Environment Variables. Set it to your tenant hostname only (e.g. dev-xxxx.us.auth0.com) with no spaces, quotes, or extra text."
      );
    }
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", `${baseUrl}/api/auth/callback`);
    authorizeUrl.searchParams.set("scope", "openid profile email");
    authorizeUrl.searchParams.set("state", state);
    if (provider === "google") {
      authorizeUrl.searchParams.set("connection", "google-oauth2");
    }
    if (mode === "signup") {
      authorizeUrl.searchParams.set("screen_hint", "signup");
    }

    const stateCookieValue = encryptSessionPayload(
      { state, returnTo, exp: Date.now() + 10 * 60 * 1000 },
      sessionSecret
    );

    const response = NextResponse.redirect(authorizeUrl);
    response.cookies.set(OAUTH_STATE_COOKIE, stateCookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return response;
  } catch (err) {
    console.error("[auth/login] Failed to start Auth0 login:", err);
    const message = err instanceof Error ? err.message : "Could not initialize Auth0 sign-in";
    return NextResponse.redirect(
      new URL(`/account?authError=${encodeURIComponent(message)}`, req.url)
    );
  }
}
