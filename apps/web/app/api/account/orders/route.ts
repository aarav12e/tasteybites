import { forwardAccountRequest } from "@/lib/auth-session";

export async function GET() {
  return forwardAccountRequest("/account/orders", "GET");
}
