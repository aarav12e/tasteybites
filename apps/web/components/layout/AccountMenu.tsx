"use client";

import type { AuthSessionUser, UserProfileDTO } from "@tasteiy/shared";
import { ChevronDown, LogOut, MapPin, Package, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function AccountMenu({
  mounted,
  authenticated,
  user,
  profile,
}: {
  mounted: boolean;
  authenticated: boolean;
  user: AuthSessionUser | null;
  profile: UserProfileDTO | null;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (!mounted || !authenticated || !user) {
    return (
      <div className="flex items-center gap-1.5">
        <Link
          href="/account"
          aria-label="Sign In"
          className="btn btn-ghost btn-sm rounded-full px-2.5 sm:px-3 text-xs font-semibold text-[#3B2416] hover:bg-[#F6E8D0] gap-1"
        >
          <UserIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Sign In</span>
        </Link>
        <a
          href="/api/auth/login?mode=signup&returnTo=/account"
          className="hidden md:inline-flex btn btn-sm btn-outline rounded-full border-[#3B2416]/35 text-[#3B2416] hover:bg-[#3B2416] hover:text-[#FFF8EC] px-3.5 text-xs font-semibold"
        >
          Sign Up
        </a>
      </div>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Account menu"
        className="btn btn-ghost btn-sm rounded-full gap-1.5 px-2 border border-[#3B2416]/20 hover:bg-[#F6E8D0]"
      >
        {user.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatar}
            alt={user.name}
            referrerPolicy="no-referrer"
            className="w-6 h-6 rounded-full object-cover"
          />
        ) : (
          <span className="w-6 h-6 rounded-full bg-[#B51E06] text-[#FFF8EC] text-xs font-bold flex items-center justify-center">
            {(profile?.name || user.name || user.email).charAt(0).toUpperCase()}
          </span>
        )}
        <span className="hidden sm:inline max-w-[80px] truncate text-xs font-semibold text-[#3B2416]">
          {(profile?.name || user.name).split(" ")[0]}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#3B2416]/60 hidden sm:block" />
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-60 bg-base-100 border border-base-300 rounded-2xl shadow-xl overflow-hidden z-40 animate-modal-pop">
          <div className="px-4 py-3 bg-base-200/70 border-b border-base-300">
            <p className="font-heading font-bold text-sm text-neutral truncate">
              {profile?.name || user.name}
            </p>
            <p className="text-xs text-neutral/70 truncate">{user.email}</p>
          </div>
          <div className="p-1.5 space-y-0.5 text-sm">
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-base-200 text-neutral"
            >
              <UserIcon className="w-4 h-4 text-secondary" />
              Profile &amp; Phone
            </Link>
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-base-200 text-neutral"
            >
              <MapPin className="w-4 h-4 text-secondary" />
              Saved Addresses
            </Link>
            <Link
              href="/account#orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-base-200 text-neutral"
            >
              <Package className="w-4 h-4 text-secondary" />
              My Orders
            </Link>
            <a
              href="/api/auth/logout"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-error/10 text-error"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
