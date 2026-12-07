"use client";

import {
  ExternalLink,
  FileText,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShoppingCart,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

const SIDEBAR_STORAGE_KEY = "tasteiy-admin-sidebar-collapsed";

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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data, error, isLoading } = useSWR(
    "/admin/me",
    () => apiFetch<{ adminId: string }>("/admin/me", { isAdmin: true }),
    { shouldRetryOnError: false }
  );

  useEffect(() => {
    document.body.dataset.adminShell = "true";
    return () => {
      delete document.body.dataset.adminShell;
    };
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true") {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (error) {
      router.replace(`/${adminPath}/login`);
    }
  }, [error, adminPath, router]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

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
    { href: `/${adminPath}/customers`, label: "Customers", icon: Users },
    { href: `/${adminPath}/blogs`, label: "Blogs", icon: FileText },
    { href: `/${adminPath}/testimonials`, label: "Reviews", icon: MessageSquareQuote },
    { href: `/${adminPath}/coupons`, label: "Coupons", icon: TicketPercent },
    { href: `/${adminPath}/settings`, label: "Settings", icon: Settings },
  ];

  const renderSidebarContent = (isCollapsed: boolean, isMobile = false) => (
    <>
      <div className="space-y-5">
        <div
          className={`flex items-center ${
            isCollapsed ? "justify-center" : "justify-between px-2"
          } gap-2`}
        >
          {isCollapsed ? (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-10 h-10 rounded-xl bg-primary text-primary-content font-heading font-bold text-lg flex items-center justify-center hover:brightness-95 transition"
            >
              <PanelLeftOpen className="w-5 h-5" />
            </button>
          ) : (
            <>
              <div className="min-w-0">
                <p className="font-heading text-xl font-bold text-primary truncate">
                  Tasteiy Admin
                </p>
                <p className="text-xs text-neutral-content/70 truncate">
                  Signed in: {data.data.adminId}
                </p>
              </div>

              {isMobile ? (
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close sidebar"
                  className="btn btn-ghost btn-sm btn-circle text-neutral-content"
                >
                  <X className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                  className="btn btn-ghost btn-xs btn-square text-neutral-content/80 hover:text-primary"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>

        <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                title={isCollapsed ? label : undefined}
                aria-label={label}
                className={`flex items-center ${
                  isCollapsed ? "justify-center px-2" : "gap-2.5 px-3"
                } py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-primary text-primary-content shadow-sm"
                    : "text-neutral-content/85 hover:bg-base-100/10"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCollapsed ? <span>{label}</span> : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-neutral-content/15 flex flex-col gap-2">
        <Link
          href="/"
          target="_blank"
          title={isCollapsed ? "View Storefront" : undefined}
          className={`btn btn-xs btn-ghost text-neutral-content ${
            isCollapsed ? "justify-center px-0" : "justify-start gap-2"
          }`}
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          {!isCollapsed ? <span>View Storefront ↗</span> : null}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? "Logout" : undefined}
          aria-label="Logout"
          className={`btn btn-sm btn-outline border-neutral-content/30 text-neutral-content ${
            isCollapsed ? "justify-center px-0" : "justify-start gap-2"
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed ? <span>Logout</span> : null}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-base-100 flex flex-col lg:flex-row">
      {/* Mobile sticky top bar */}
      <div className="lg:hidden sticky top-0 z-30 bg-neutral text-neutral-content px-4 h-14 flex items-center justify-between border-b border-neutral-content/15 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="btn btn-ghost btn-sm btn-square text-neutral-content"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-heading text-lg font-bold text-primary">Tasteiy Admin</span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-xs btn-outline border-neutral-content/30 text-neutral-content gap-1"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-neutral/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full bg-neutral text-neutral-content flex flex-col justify-between p-4 overflow-y-auto shadow-2xl">
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      ) : null}

      {/* Desktop pinned, collapsible sidebar (does not scroll with main content) */}
      <aside
        className={`hidden lg:flex ${
          collapsed ? "w-20" : "w-64"
        } h-screen shrink-0 bg-neutral text-neutral-content flex-col justify-between p-4 border-r border-neutral-content/10 overflow-y-auto no-scrollbar transition-all duration-200`}
      >
        {renderSidebarContent(collapsed, false)}
      </aside>

      {/* Independently scrollable right-side content pane */}
      <main className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto">
        <div className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          <header className="border-b border-base-300 pb-4 flex items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-neutral">{title}</h1>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
