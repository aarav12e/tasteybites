import "server-only";
import type { AuthSessionUser } from "@tasteiy/shared";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api-url";
import { publicEnv } from "@/lib/env";

export const USER_SESSION_COOKIE = "tasteiy_user_session";
export const OAUTH_STATE_COOKIE = "tasteiy_oauth_state";

interface StoredSession extends AuthSessionUser {
  exp: number;
}

function cleanEnvValue(value: string | undefined): string {
  if (!value) return "";
  let trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Normalizes an Auth0 tenant domain string to a bare hostname
 * (strips accidental `https://`, quotes, whitespace, or trailing paths).
 */
export function normalizeAuth0Domain(rawDomain: string | undefined): string {
  const cleaned = cleanEnvValue(rawDomain);
  if (!cleaned) return "";
  try {
    const parsed = cleaned.includes("://")
      ? new URL(cleaned)
      : new URL(`https://${cleaned.split("/")[0]}`);
    return parsed.hostname;
  } catch {
    return cleaned.replace(/^https?:\/\//i, "").split("/")[0].trim();
  }
}

export function getAuth0Config(requestOrigin?: string) {
  const domain = normalizeAuth0Domain(process.env.AUTH0_DOMAIN);
  const clientId = cleanEnvValue(process.env.AUTH0_CLIENT_ID);
  const clientSecret = cleanEnvValue(process.env.AUTH0_CLIENT_SECRET);
  const rawBaseUrl = cleanEnvValue(process.env.AUTH0_BASE_URL).replace(/\/+$/, "");
  const siteBaseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  const isRemoteRequest =
    Boolean(requestOrigin) && !/localhost|127\.0\.0\.1/i.test(requestOrigin as string);

  let baseUrl = rawBaseUrl || siteBaseUrl;
  if (isRemoteRequest && (!rawBaseUrl || /localhost|127\.0\.0\.1/i.test(rawBaseUrl))) {
    baseUrl = /localhost|127\.0\.0\.1/i.test(siteBaseUrl)
      ? (requestOrigin as string).replace(/\/+$/, "")
      : siteBaseUrl;
  }

  const sessionSecret = cleanEnvValue(process.env.AUTH0_SECRET) || clientSecret;
  const userJwtSecret = cleanEnvValue(process.env.USER_JWT_SECRET);

  return { domain, clientId, clientSecret, baseUrl, sessionSecret, userJwtSecret };
}

function isPlaceholderValue(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    !value ||
    (lower.startsWith("<") && lower.endsWith(">")) ||
    lower.includes("your-auth0-") ||
    lower.startsWith("replace-with-")
  );
}

export function isAuth0Configured(): boolean {
  const cfg = getAuth0Config();
  return Boolean(
    cfg.domain &&
      cfg.clientId &&
      cfg.clientSecret &&
      cfg.sessionSecret &&
      !isPlaceholderValue(cfg.domain) &&
      !isPlaceholderValue(cfg.clientId) &&
      !isPlaceholderValue(cfg.clientSecret) &&
      !isPlaceholderValue(cfg.sessionSecret)
  );
}

function deriveAesKey(secret: string): Buffer {
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptSessionPayload(payload: object, secret: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", deriveAesKey(secret), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptSessionPayload<T>(token: string, secret: string): T | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [ivB64, tagB64, dataB64] = parts;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      deriveAesKey(secret),
      Buffer.from(ivB64, "base64url")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64url")),
      decipher.final(),
    ]);
    return JSON.parse(decrypted.toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function getSessionUser(): AuthSessionUser | null {
  const { sessionSecret } = getAuth0Config();
  if (!sessionSecret) return null;

  const raw = cookies().get(USER_SESSION_COOKIE)?.value;
  if (!raw) return null;

  const decoded = decryptSessionPayload<StoredSession>(raw, sessionSecret);
  if (!decoded || !decoded.auth0Id || !decoded.email || decoded.exp < Date.now()) {
    return null;
  }

  return {
    auth0Id: decoded.auth0Id,
    email: decoded.email,
    name: decoded.name,
    avatar: decoded.avatar || "",
  };
}

export function createSessionCookieValue(user: AuthSessionUser): string {
  const { sessionSecret } = getAuth0Config();
  const payload: StoredSession = {
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  return encryptSessionPayload(payload, sessionSecret);
}

export function signUserApiToken(user: AuthSessionUser): string {
  const { userJwtSecret } = getAuth0Config();
  if (!userJwtSecret) {
    throw new Error("USER_JWT_SECRET is not configured");
  }
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      role: "customer",
      auth0Id: user.auth0Id,
      email: user.email,
      name: user.name,
      avatar: user.avatar || "",
      iat: now,
      exp: now + 300,
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", userJwtSecret)
    .update(`${header}.${payload}`)
    .digest("base64url");

  return `${header}.${payload}.${signature}`;
}

export async function forwardAccountRequest(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: unknown
) {
  const user = getSessionUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Please sign in first", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  try {
    const token = signUserApiToken(user);
    const res = await fetch(`${getServerApiBaseUrl()}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);
    return NextResponse.json(
      json || { success: false, message: "Unexpected API response", code: "API_ERROR" },
      { status: res.status }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Could not reach backend API",
        code: "BACKEND_UNAVAILABLE",
      },
      { status: 502 }
    );
  }
}
