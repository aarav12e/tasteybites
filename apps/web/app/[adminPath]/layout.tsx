import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServerEnv } from "@/lib/server-env";

export const metadata: Metadata = {
  title: "Control Room",
  robots: { index: false, follow: false },
};

export default function AdminPathLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { adminPath: string };
}) {
  const { ADMIN_PATH } = getServerEnv();
  if (params.adminPath !== ADMIN_PATH) {
    notFound();
  }

  return <>{children}</>;
}
