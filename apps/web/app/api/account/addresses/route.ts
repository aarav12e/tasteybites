import { NextRequest } from "next/server";
import { forwardAccountRequest } from "@/lib/auth-session";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  return forwardAccountRequest("/account/addresses", "POST", body);
}
