import type { AuthSessionUser } from "@tasteiy/shared";
import { NextRequest, NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE,
  USER_SESSION_COOKIE,
  createSessionCookieValue,
  decryptSessionPayload,
  getAuth0Config,
  signUserApiToken,
} from "@/lib/auth-session";
import { getServerApiBaseUrl } from "@/lib/api-url";

export const dynamic = "force-dynamic";

interface OAuthStatePayload {
  state: string;
  returnTo: string;
  exp: number;
}

function decodeJwtPayload(jwtToken: string): Record<string, unknown> | null {
  try {
    const [, payload] = jwtToken.split(".");
    if (!payload) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { domain, clientId, clientSecret, baseUrl, sessionSecret } = getAuth0Config(
    req.nextUrl.origin
  );

  const authError = req.nextUrl.searchParams.get("error");
  if (authError) {
    const desc = req.nextUrl.searchParams.get("error_description") || authError;
    return NextResponse.redirect(
      new URL(`/account?authError=${encodeURIComponent(desc)}`, baseUrl)
    );
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const rawStateCookie = req.cookies.get(OAUTH_STATE_COOKIE)?.value;
  const savedState = rawStateCookie
    ? decryptSessionPayload<OAuthStatePayload>(rawStateCookie, sessionSecret)
    : null;

  if (!code || !state || !savedState || savedState.state !== state || savedState.exp < Date.now()) {
    const res = NextResponse.redirect(new URL("/account?authError=invalid_state", baseUrl));
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  }

  try {
    const tokenRes = await fetch(`https://${domain}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: `${baseUrl}/api/auth/callback`,
      }),
      cache: "no-store",
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      id_token?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(tokenJson.error_description || "Token exchange failed");
    }

    let profileInfo: Record<string, unknown> | null = null;
    const userInfoRes = await fetch(`https://${domain}/userinfo`, {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      cache: "no-store",
    });

    if (userInfoRes.ok) {
      profileInfo = (await userInfoRes.json()) as Record<string, unknown>;
    } else if (tokenJson.id_token) {
      profileInfo = decodeJwtPayload(tokenJson.id_token);
    }

    const auth0Id = typeof profileInfo?.sub === "string" ? profileInfo.sub : "";
    const email = typeof profileInfo?.email === "string" ? profileInfo.email.toLowerCase() : "";
    const name =
      typeof profileInfo?.name === "string" && profileInfo.name.trim()
        ? profileInfo.name.trim()
        : email.split("@")[0] || "Tasteiy Customer";
    const avatar = typeof profileInfo?.picture === "string" ? profileInfo.picture : "";

    if (!auth0Id || !email) {
      throw new Error("Google/Auth0 account did not return an email address");
    }

    const sessionUser: AuthSessionUser = { auth0Id, email, name, avatar };

    // Sync customer profile in MongoDB via Express API (best-effort)
    try {
      const apiToken = signUserApiToken(sessionUser);
      await fetch(`${getServerApiBaseUrl()}/account/profile`, {
        method: "GET",
        headers: { Authorization: `Bearer ${apiToken}` },
        cache: "no-store",
      });
    } catch {
      // Non-blocking: user can still sign in and retry profile sync on /account
    }

    const returnTo =
      savedState.returnTo?.startsWith("/") && !savedState.returnTo.startsWith("//")
        ? savedState.returnTo
        : "/account";

    const response = NextResponse.redirect(new URL(returnTo, baseUrl));
    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.set(USER_SESSION_COOKIE, createSessionCookieValue(sessionUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication failed";
    const res = NextResponse.redirect(
      new URL(`/account?authError=${encodeURIComponent(message)}`, baseUrl)
    );
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  }
}
