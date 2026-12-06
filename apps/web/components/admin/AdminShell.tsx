"use client";

import {
  FileText,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingCart,
  TicketPercent,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export function AdminShell({
  adminPath,
  title,
  children,
}: {
  adminPath: string;
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { data, error, isLoading } = useSWR(
    "/admin/me",
    () => apiFetch<{ adminId: string; totpEnabled: boolean }>("/admin/me", { isAdmin: true }),
    { shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error) {
      router.replace(`/${adminPath}/login`);
    }
  }, [error, adminPath, router]);

  const handleLogout = async () => {
    try {
      await apiFetch("/admin/logout", { method: "POST", isAdmin: true });
      notify.success("Logged out");
      router.replace(`/${adminPath}/login`);
    } catch {
      notify.error("Logout failed");
    }
  };

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-base-100 p-8 space-y-4">
        <div className="skeleton h-12 w-64" />
        <div className="skeleton h-96 w-full rounded-box" />
      </div>
    );
  }

  const navItems = [
    { href: `/${adminPath}/dashboard`, label: "Dashboard", icon: LayoutDashboard },
    { href: `/${adminPath}/products`, label: "Products", icon: Package },
    { href: `/${adminPath}/categories`, label: "Categories", icon: FolderTree },
    { href: `/${adminPath}/orders`, label: "Orders", icon: ShoppingCart },
    { href: `/${adminPath}/blogs`, label: "Blogs", icon: FileText },
    { href: `/${adminPath}/testimonials`, label: "Reviews", icon: MessageSquareQuote },
    { href: `/${adminPath}/coupons`, label: "Coupons", icon: TicketPercent },
    { href: `/${adminPath}/settings`, label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-base-100 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-neutral text-neutral-content shrink-0 flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center justify-between lg:block px-2">
            <div>
              <p className="font-heading text-xl font-bold text-primary">Tasteiy Admin</p>
              <p className="text-xs text-neutral-content/70">Signed in: {data.data.adminId}</p>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-primary text-primary-content"
                      : "text-neutral-content/85 hover:bg-base-100/10"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-neutral-content/15 flex lg:flex-col gap-2">
          <Link href="/" target="_blank" className="btn btn-xs btn-ghost text-neutral-content justify-start">
            View Storefront ↗
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm btn-outline border-neutral-content/30 text-neutral-content gap-2 justify-start"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
        <header className="border-b border-base-300 pb-4">
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-neutral">{title}</h1>
        </header>
        {children}
      </main>
    </div>
  );
}
