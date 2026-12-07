import type { ApiErrorResponse, ApiMeta, ApiSuccessResponse } from "@tasteiy/shared";
import { getServerApiBaseUrl } from "./api-url";

export class ApiClientError extends Error {
  status: number;
  code: string;
  errors?: Record<string, string[]>;

  constructor(message: string, status = 500, code = "API_ERROR", errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

interface FetchOptions extends RequestInit {
  revalidate?: number;
  isAdmin?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<{ data: T; meta?: ApiMeta }> {
  const { revalidate, isAdmin = false, headers: customHeaders, ...rest } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const isBrowser = typeof window !== "undefined";
  const url = isBrowser
    ? `/api/proxy${normalizedPath}`
    : `${getServerApiBaseUrl()}${normalizedPath}`;

  const method = (rest.method || "GET").toUpperCase();
  const headers = new Headers(customHeaders);
  if (!headers.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (isAdmin && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers.set("X-Requested-With", "XMLHttpRequest");
  }

  const fetchInit: RequestInit = {
    ...rest,
    headers,
    ...(isAdmin ? { credentials: "include" as RequestCredentials } : {}),
    ...(revalidate !== undefined && !isBrowser ? { next: { revalidate } } : {}),
  };

  let res: Response;
  try {
    res = await fetch(url, fetchInit);
  } catch (err) {
    throw new ApiClientError(
      err instanceof Error ? `Could not connect to API (${err.message})` : "Could not connect to API",
      0,
      "NETWORK_ERROR"
    );
  }
  const json = (await res.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | null;

  if (!res.ok || !json || !json.success) {
    const errPayload = json && !json.success ? json : null;
    throw new ApiClientError(
      errPayload?.message || `Request failed (${res.status})`,
      res.status,
      errPayload?.code || "REQUEST_FAILED",
      errPayload?.errors
    );
  }

  return { data: json.data, meta: json.meta };
}

export async function safeServerFetch<T>(
  path: string,
  fallback: T,
  revalidate = 300
): Promise<{ data: T; meta?: ApiMeta }> {
  try {
    return await apiFetch<T>(path, { revalidate });
  } catch {
    return { data: fallback };
  }
}
