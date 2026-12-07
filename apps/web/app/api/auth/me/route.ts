import type { UserProfileDTO } from "@tasteiy/shared";
import { NextResponse } from "next/server";
import { getSessionUser, signUserApiToken } from "@/lib/auth-session";
import { getServerApiBaseUrl } from "@/lib/api-url";

export async function GET() {
  const user = getSessionUser();
  if (!user) {
    return NextResponse.json({
      success: true,
      data: { authenticated: false, user: null, profile: null },
    });
  }

  let profile: UserProfileDTO | null = null;
  try {
    const token = signUserApiToken(user);
    const res = await fetch(`${getServerApiBaseUrl()}/account/profile`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: UserProfileDTO };
      if (json.success && json.data) {
        profile = json.data;
      }
    }
  } catch {
    profile = null;
  }

  return NextResponse.json({
    success: true,
    data: { authenticated: true, user, profile },
  });
}
