"use client";

import type { OrderDTO } from "@tasteiy/shared";
import { LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
import Link from "next/link";
import useSWR from "swr";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { AddressBookSection } from "./AddressBookSection";
import { OrderHistorySection } from "./OrderHistorySection";
import { ProfileCard } from "./ProfileCard";

async function fetchAccountOrders(): Promise<OrderDTO[]> {
  const res = await fetch("/api/account/orders", { cache: "no-store" });
  const json = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: OrderDTO[];
  } | null;
  if (!res.ok || !json?.success || !json.data) return [];
  return json.data;
}

export function AccountDashboardClient({ authError }: { authError?: string }) {
  const { authenticated, user, profile, isLoading, mutate } = useCurrentUser();
  const { data: orders = [], isLoading: loadingOrders } = useSWR(
    authenticated ? "/api/account/orders" : null,
    fetchAccountOrders
  );

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
        <div className="skeleton h-12 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-72 w-full rounded-box" />
          <div className="skeleton h-72 w-full rounded-box" />
        </div>
      </div>
    );
  }

  if (!authenticated || !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-base-200/90 border border-base-300 rounded-3xl p-8 text-center space-y-6 shadow-md">
          <div className="w-16 h-16 rounded-2xl bg-primary text-primary-content mx-auto flex items-center justify-center shadow-sm">
            <UserIcon className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <p className="font-accent text-2xl text-secondary">Welcome to Tasteiy</p>
            <h1 className="text-3xl font-heading font-bold text-neutral">Sign In to Your Account</h1>
            <p className="text-sm text-neutral/80">
              Save your phone number and delivery addresses for faster checkout and track all your
              snack orders in one place.
            </p>
          </div>

          {authError ? (
            <div className="alert alert-error text-xs text-left rounded-xl">
              <span>Sign-in could not complete: {authError}</span>
            </div>
          ) : null}

          <div className="space-y-3 pt-2">
            <a
              href="/api/auth/login?provider=google&returnTo=/account"
              className="btn btn-primary w-full rounded-full gap-3 shadow-sm text-base"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              Continue with Google
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a href="/api/auth/login?returnTo=/account" className="btn btn-outline border-neutral text-neutral rounded-full">
                Sign In with Email
              </a>
              <a href="/api/auth/login?mode=signup&returnTo=/account" className="btn btn-secondary rounded-full">
                Create Account (Sign Up)
              </a>
            </div>
          </div>

          <p className="text-[11px] text-neutral/70">
            New to Tasteiy? <strong>Continue with Google</strong> or{" "}
            <strong>Create Account</strong> automatically sets up your profile.
          </p>

          <div className="flex items-center justify-center gap-2 text-xs text-neutral/70 pt-2">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span>Secured by Auth0 · Guest checkout is always available</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <header className="bg-base-200/90 border border-base-300 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border border-base-300"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-primary text-primary-content font-heading font-bold text-2xl flex items-center justify-center">
              {(user.name || user.email).charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <p className="font-accent text-xl text-secondary">Welcome back</p>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-neutral">
              {profile?.name || user.name}
            </h1>
            <p className="text-xs sm:text-sm text-neutral/75">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Link href="/shop" className="btn btn-primary btn-sm rounded-full px-4">
            Shop Snacks
          </Link>
          <a
            href="/api/auth/logout"
            className="btn btn-outline btn-sm border-neutral text-neutral rounded-full gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </a>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <ProfileCard user={user} profile={profile} onUpdated={mutate} />
        <AddressBookSection addresses={profile?.addresses || []} onUpdated={mutate} />
      </div>

      <OrderHistorySection userEmail={user.email} orders={orders} loadingOrders={loadingOrders} />
    </div>
  );
}
