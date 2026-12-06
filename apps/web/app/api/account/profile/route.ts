import { NextRequest } from "next/server";
import { forwardAccountRequest } from "@/lib/auth-session";

export async function GET() {
  return forwardAccountRequest("/account/profile", "GET");
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  return forwardAccountRequest("/account/profile", "PATCH", body);
}
