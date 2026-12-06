import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/server-env";

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  const serverEnv = getServerEnv();

  if (secret !== serverEnv.REVALIDATE_SECRET) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { paths?: string[] };
  const paths = Array.isArray(body.paths) && body.paths.length > 0 ? body.paths : ["/", "/shop", "/blog"];

  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({ success: true, revalidated: paths });
}
