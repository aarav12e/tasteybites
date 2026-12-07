import { publicEnv } from "./env";

/**
 * Normalizes an API base URL by trimming trailing slashes and appending
 * `/api/v1` when only a bare origin/root URL is configured.
 */
export function normalizeApiBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  try {
    const parsed = new URL(trimmed);
    if (parsed.pathname === "/" || parsed.pathname === "") {
      return `${trimmed}/api/v1`;
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

/**
 * Resolves the upstream API base URL for server-side requests and the proxy.
 * Allows a runtime server-only `API_URL` override over build-time `NEXT_PUBLIC_API_URL`.
 */
export function getServerApiBaseUrl(): string {
  const serverOverride = typeof window === "undefined" ? process.env.API_URL?.trim() : "";
  return normalizeApiBaseUrl(serverOverride || publicEnv.NEXT_PUBLIC_API_URL);
}
