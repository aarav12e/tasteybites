import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api-url";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "authorization",
  "content-type",
  "cookie",
  "user-agent",
  "x-requested-with",
] as const;

const SKIPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "set-cookie",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function rewriteProxyCookie(cookieStr: string, isHttps: boolean): string {
  let rewritten = cookieStr
    .replace(/;\s*Domain=[^;]*/gi, "")
    .replace(/;\s*SameSite=None/gi, "; SameSite=Lax");
  if (!isHttps) {
    rewritten = rewritten.replace(/;\s*Secure/gi, "");
  }
  return rewritten;
}

function validateAndBuildTargetUrl(pathSegments: string[], search: string): URL | null {
  if (!Array.isArray(pathSegments) || pathSegments.length === 0) {
    return null;
  }

  for (const segment of pathSegments) {
    if (!segment || segment === "." || segment === ".." || segment.includes("\\") || segment.includes("://")) {
      return null;
    }
  }

  const baseRaw = getServerApiBaseUrl().replace(/\/+$/, "");
  const baseUrl = new URL(baseRaw);
  const encodedPath = pathSegments.map(encodeURIComponent).join("/");
  const targetUrl = new URL(`${baseRaw}/${encodedPath}${search}`);

  const basePrefix = baseUrl.pathname.endsWith("/") ? baseUrl.pathname : `${baseUrl.pathname}/`;
  if (targetUrl.origin !== baseUrl.origin || !targetUrl.pathname.startsWith(basePrefix)) {
    return null;
  }

  return targetUrl;
}

async function handleProxy(req: NextRequest, { params }: { params: { path: string[] } }) {
  const targetUrl = validateAndBuildTargetUrl(params.path, req.nextUrl.search);
  if (!targetUrl) {
    return NextResponse.json(
      { success: false, code: "INVALID_PATH", message: "Invalid API proxy path" },
      { status: 400 }
    );
  }

  const isHostedOnVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
  if (isHostedOnVercel && ["localhost", "127.0.0.1"].includes(targetUrl.hostname)) {
    return NextResponse.json(
      {
        success: false,
        code: "MISCONFIGURED_API_URL",
        message:
          "Frontend is still pointing to localhost on Vercel. Set NEXT_PUBLIC_API_URL (or API_URL) to your live Render URL (e.g. https://tasteybites.onrender.com/api/v1) and redeploy.",
      },
      { status: 502 }
    );
  }

  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const val = req.headers.get(name);
    if (val) {
      headers.set(name, val);
    }
  }

  const forwardedFor = req.headers.get("x-forwarded-for") || req.ip;
  if (forwardedFor) {
    headers.set("x-forwarded-for", forwardedFor);
  }

  const method = req.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const rawBody = hasBody ? await req.arrayBuffer() : undefined;

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(targetUrl.toString(), {
      method,
      headers,
      body: rawBody && rawBody.byteLength > 0 ? rawBody : undefined,
      cache: "no-store",
    });
  } catch (err) {
    console.error("[api-proxy] Upstream fetch error:", targetUrl.toString(), err);
    return NextResponse.json(
      {
        success: false,
        code: "UPSTREAM_UNREACHABLE",
        message:
          "Cannot reach backend API server. Check that your Render backend is awake and NEXT_PUBLIC_API_URL / API_URL matches its live URL.",
      },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  upstreamRes.headers.forEach((value, key) => {
    if (!SKIPPED_RESPONSE_HEADERS.has(key.toLowerCase())) {
      responseHeaders.set(key, value);
    }
  });

  const isHttps =
    req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  const rawCookies =
    typeof upstreamRes.headers.getSetCookie === "function"
      ? upstreamRes.headers.getSetCookie()
      : upstreamRes.headers.get("set-cookie")
        ? [upstreamRes.headers.get("set-cookie") as string]
        : [];

  for (const cookieStr of rawCookies) {
    responseHeaders.append("set-cookie", rewriteProxyCookie(cookieStr, isHttps));
  }

  const responseBody =
    upstreamRes.status === 204 || upstreamRes.status === 304 ? null : upstreamRes.body;

  return new NextResponse(responseBody, {
    status: upstreamRes.status,
    headers: responseHeaders,
  });
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
