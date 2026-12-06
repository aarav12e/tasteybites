import { NextRequest } from "next/server";
import { forwardAccountRequest } from "@/lib/auth-session";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { addressId: string } }
) {
  const body = await req.json().catch(() => null);
  return forwardAccountRequest(`/account/addresses/${params.addressId}`, "PATCH", body);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { addressId: string } }
) {
  return forwardAccountRequest(`/account/addresses/${params.addressId}`, "DELETE");
}
