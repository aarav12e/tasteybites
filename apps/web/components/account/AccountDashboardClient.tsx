"use client";

import type { OrderDTO } from "@tasteiy/shared";
import {
  AlertCircle,
  LogOut,
  Mail,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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

export function AccountDashboardClient({
  authError,
  initialMode = "signin",
}: {
  authError?: string;
  initialMode?: "signin" | "signup";
}) {
  const [authMode, setAuthMode] = useState<"signin" | "signup">(initialMode);
  const { authenticated, user, profile, isLoading, mutate } = useCurrentUser();
  const { data: orders = [], isLoading: loadingOrders } = useSWR(
    authenticated ? "/api/account/orders" : null,
    fetchAccountOrders
  );

  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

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
    const isSignup = authMode === "signup";
    const googleHref = isSignup
      ? "/api/auth/login?provider=google&mode=signup&returnTo=/account"
      : "/api/auth/login?provider=google&returnTo=/account";
    const emailHref = isSignup
      ? "/api/auth/login?mode=signup&returnTo=/account"
      : "/api/auth/login?returnTo=/account";

    return (
      <section className="heritage-pattern py-10 sm:py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] bg-base-100 border border-base-300 shadow-[0_24px_60px_-22px_rgba(59,36,22,0.18)] overflow-hidden">
            {/* Left Editorial Heritage Showcase */}
            <aside className="lg:col-span-5 relative bg-neutral text-neutral-content min-h-[280px] lg:min-h-[560px] flex flex-col justify-between p-7 sm:p-9 overflow-hidden">
              <Image
                src={isSignup ? "/images/hero-thekua-red.jpg" : "/images/heritage-spread.jpg"}
                alt="Fresh handmade Bihari snacks from Tasteiy Kitchen"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center opacity-55 transition-opacity duration-300"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-neutral via-neutral/80 to-neutral/40"
              />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-neutral/85 backdrop-blur-sm border border-primary/35 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Tasteiy Kitchen Club
                </span>
              </div>

              <div className="relative z-10 space-y-5 mt-8 lg:mt-0">
                <div className="space-y-1.5">
                  <p className="font-accent text-2xl sm:text-3xl text-primary leading-none">
                    {isSignup ? "Crafted for festival & tea-time" : "Freshly batched in desi ghee"}
                  </p>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-base-100 leading-tight">
                    {isSignup
                      ? "Join Bihar's Artisanal Snack Kitchen."
                      : "Your Bihari Snack Pantry, Always Ready."}
                  </h2>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm text-base-100/90">
                  <li className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary/20 border border-primary/35 text-primary flex items-center justify-center shrink-0">
                      <PackageCheck className="w-3.5 h-3.5" />
                    </span>
                    <span>Live order tracking & one-tap reorders</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary/20 border border-primary/35 text-primary flex items-center justify-center shrink-0">
                      <MapPin className="w-3.5 h-3.5" />
                    </span>
                    <span>Saved delivery addresses for 10-second checkout</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary/20 border border-primary/35 text-primary flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <span>Early drops on festive Thekua & Tilkut tins</span>
                  </li>
                </ul>
              </div>
            </aside>

            {/* Right Auth Studio */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-gradient-to-br from-base-100 via-base-100 to-base-200/65">
              <div className="max-w-md w-full mx-auto space-y-6">
                {/* Sign In / Create Account Switcher */}
                <div
                  role="tablist"
                  aria-label="Account mode"
                  className="grid grid-cols-2 p-1 rounded-2xl bg-base-200/90 border border-base-300"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isSignup}
                    onClick={() => setAuthMode("signin")}
                    className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                      !isSignup
                        ? "bg-base-100 text-neutral shadow-sm"
                        : "text-neutral/65 hover:text-neutral"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSignup}
                    onClick={() => setAuthMode("signup")}
                    className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                      isSignup
                        ? "bg-base-100 text-neutral shadow-sm"
                        : "text-neutral/65 hover:text-neutral"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
                    {isSignup ? "New Member Onboarding" : "Welcome Back"}
                  </p>
                  <h1 className="font-heading text-3xl sm:text-[2.35rem] font-bold text-neutral leading-[1.15] tracking-tight">
                    {isSignup ? "Create Your Tasteiy Account" : "Sign In to Your Account"}
                  </h1>
                  <p className="font-prose text-sm sm:text-[15px] text-neutral/75 leading-relaxed">
                    {isSignup
                      ? "Set up your Tasteiy Kitchen profile in seconds to save delivery addresses and track every fresh batch."
                      : "Save your phone number and delivery addresses for faster checkout and track every fresh batch to your door."}
                  </p>
                </div>

                {authError ? (
                  <div
                    role="alert"
                    className="rounded-2xl border border-error/25 bg-error/[0.07] px-4 py-3 flex items-start gap-3 text-left"
                  >
                    <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <p className="font-semibold text-error">Sign-in could not complete</p>
                      <p className="text-neutral/85 break-words">{authError}</p>
                    </div>
                  </div>
                ) : null}

                <div className="space-y-4 pt-1">
                  <a
                    href={googleHref}
                    className="w-full min-h-[3.25rem] px-5 py-3 rounded-2xl border border-base-300 bg-white hover:bg-base-200/75 text-neutral font-medium text-[15px] shadow-sm hover:shadow transition-all flex items-center justify-center gap-3"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                      />
                    </svg>
                    <span>{isSignup ? "Sign Up with Google" : "Continue with Google"}</span>
                  </a>

                  <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-neutral/50">
                    <span className="h-px flex-1 bg-base-300" />
                    <span>or use email</span>
                    <span className="h-px flex-1 bg-base-300" />
                  </div>

                  <a
                    href={emailHref}
                    className={`w-full min-h-[3.1rem] px-5 py-3 rounded-2xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
                      isSignup
                        ? "bg-secondary hover:bg-secondary/90 text-secondary-content"
                        : "bg-primary hover:bg-primary/90 text-primary-content"
                    }`}
                  >
                    {isSignup ? (
                      <>
                        <UserPlus className="w-4 h-4 shrink-0" />
                        <span>Create Account with Email</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 shrink-0" />
                        <span>Sign In with Email</span>
                      </>
                    )}
                  </a>
                </div>

                <p className="text-xs text-neutral/70 leading-relaxed">
                  {isSignup ? (
                    <>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => setAuthMode("signin")}
                        className="font-semibold text-secondary hover:underline underline-offset-4"
                      >
                        Sign in instead
                      </button>
                    </>
                  ) : (
                    <>
                      New to Tasteiy?{" "}
                      <button
                        type="button"
                        onClick={() => setAuthMode("signup")}
                        className="font-semibold text-secondary hover:underline underline-offset-4"
                      >
                        Create a free account
                      </button>
                    </>
                  )}
                </p>

                <div className="border-t border-base-300/80 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs text-neutral/70">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
                    <span>Secured by Auth0</span>
                  </span>
                  <Link
                    href="/shop"
                    className="font-medium text-secondary hover:underline underline-offset-4"
                  >
                    Guest checkout available · Shop snacks →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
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
