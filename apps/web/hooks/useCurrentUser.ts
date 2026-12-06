"use client";

import type { AuthSessionUser, UserProfileDTO } from "@tasteiy/shared";
import useSWR from "swr";

export interface AuthMeData {
  authenticated: boolean;
  user: AuthSessionUser | null;
  profile: UserProfileDTO | null;
}

async function fetchAuthMe(): Promise<AuthMeData> {
  const res = await fetch("/api/auth/me", { cache: "no-store" });
  const json = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: AuthMeData;
  } | null;
  if (!res.ok || !json?.success || !json.data) {
    return { authenticated: false, user: null, profile: null };
  }
  return json.data;
}

/** Fetches and caches the current Auth0 customer session and profile via SWR. */
export function useCurrentUser() {
  const { data, isLoading, mutate } = useSWR("/api/auth/me", fetchAuthMe, {
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  });

  return {
    authenticated: data?.authenticated ?? false,
    user: data?.user ?? null,
    profile: data?.profile ?? null,
    isLoading,
    mutate,
  };
}
