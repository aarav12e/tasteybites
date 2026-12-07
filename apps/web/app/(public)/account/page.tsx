import type { Metadata } from "next";
import { AccountDashboardClient } from "@/components/account/AccountDashboardClient";

export const metadata: Metadata = {
  title: "My Account & Saved Addresses",
  description: "Sign in with Google to manage your Tasteiy profile, phone number, saved delivery addresses, and order history.",
};

export default function AccountPage({
  searchParams,
}: {
  searchParams: { authError?: string; mode?: string };
}) {
  const initialMode = searchParams.mode === "signup" ? "signup" : "signin";
  return <AccountDashboardClient authError={searchParams.authError} initialMode={initialMode} />;
}
