"use client";

import { formatINR, type OrderDTO } from "@tasteiy/shared";
import {
  AlertTriangle,
  ArrowUpRight,
  IndianRupee,
  MessageSquare,
  Package,
  PackageCheck,
  PenLine,
  Plus,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";

interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  lowStockProducts: { _id: string; name: string; stock: number; price: number }[];
  totalBlogs: number;
  pendingTestimonials: number;
  unreadContacts: number;
  subscriberCount: number;
  totalRevenue: number;
  paidOrders: number;
  ordersByStatus: Record<string, number>;
  dailyRevenue: { date: string; revenue: number; orders: number }[];
  topProducts: { name: string; unitsSold: number; revenue: number }[];
  recentOrders: OrderDTO[];
}

export default function AdminDashboardPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data, isLoading } = useSWR("/admin/stats", (url) =>
    apiFetch<DashboardStats>(url, { isAdmin: true })
  );
  const stats = data?.data;

  const maxRev = Math.max(1, ...(stats?.dailyRevenue.map((d) => d.revenue) || [1]));

  return (
    <AdminShell adminPath={adminPath} title="Dashboard Overview">
      {isLoading || !stats ? (
        <TableSkeleton rows={6} cols={4} />
      ) : (
        <div className="space-y-7">
          {/* Quick Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-base-200/80 border border-base-300 rounded-2xl px-4 py-3">
            <p className="text-xs font-medium text-neutral/75">
              Quick Actions for Tasteiy Kitchen Storefront
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/${adminPath}/products`} className="btn btn-xs btn-primary rounded-lg gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Add Snack
              </Link>
              <Link href={`/${adminPath}/blogs`} className="btn btn-xs btn-outline rounded-lg gap-1.5 bg-base-100">
                <PenLine className="w-3.5 h-3.5" /> Write Blog
              </Link>
              <Link href={`/${adminPath}/orders`} className="btn btn-xs btn-outline rounded-lg gap-1.5 bg-base-100">
                <Package className="w-3.5 h-3.5" /> View Orders
              </Link>
            </div>
          </div>

          {/* Interactive KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href={`/${adminPath}/orders`}
              className="stat bg-base-200/85 border border-base-300 rounded-2xl hover:border-primary/60 hover:shadow-sm transition-all group"
            >
              <div className="stat-figure text-secondary">
                <IndianRupee className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs flex items-center gap-1">
                <span>Total Paid Revenue</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="stat-value text-2xl text-neutral">{formatINR(stats.totalRevenue)}</div>
              <div className="stat-desc">{stats.paidOrders} paid orders</div>
            </Link>

            <Link
              href={`/${adminPath}/products`}
              className="stat bg-base-200/85 border border-base-300 rounded-2xl hover:border-primary/60 hover:shadow-sm transition-all group"
            >
              <div className="stat-figure text-accent">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs flex items-center gap-1">
                <span>Published Snacks</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="stat-value text-2xl text-neutral">
                {stats.publishedProducts} / {stats.totalProducts}
              </div>
              <div className="stat-desc">{stats.totalBlogs} blog articles</div>
            </Link>

            <Link
              href={`/${adminPath}/testimonials`}
              className="stat bg-base-200/85 border border-base-300 rounded-2xl hover:border-primary/60 hover:shadow-sm transition-all group"
            >
              <div className="stat-figure text-primary">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs flex items-center gap-1">
                <span>Pending Moderation</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="stat-value text-2xl text-neutral">{stats.pendingTestimonials}</div>
              <div className="stat-desc">{stats.unreadContacts} unread contact messages</div>
            </Link>

            <Link
              href={`/${adminPath}/settings`}
              className="stat bg-base-200/85 border border-base-300 rounded-2xl hover:border-primary/60 hover:shadow-sm transition-all group"
            >
              <div className="stat-figure text-secondary">
                <PackageCheck className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs flex items-center gap-1">
                <span>Festival Subscribers</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="stat-value text-2xl text-neutral">{stats.subscriberCount}</div>
              <div className="stat-desc">View list &amp; export CSV</div>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 7-day Revenue Chart */}
            <div className="lg:col-span-7 bg-base-200/85 border border-base-300 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-bold text-neutral">7-Day Revenue</h2>
                <span className="text-xs text-neutral/65">Paid orders only</span>
              </div>
              {stats.dailyRevenue.length > 0 ? (
                <div className="flex items-end gap-3 h-48 pt-4">
                  {stats.dailyRevenue.map((day) => {
                    const heightPct = Math.max(8, Math.round((day.revenue / maxRev) * 100));
                    return (
                      <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
                        <span className="text-[10px] font-semibold text-neutral truncate max-w-full">
                          {formatINR(day.revenue)}
                        </span>
                        <div
                          className="w-full max-w-[44px] bg-gradient-to-t from-primary to-secondary/85 rounded-t-lg transition-all"
                          style={{ height: `${heightPct}%` }}
                          title={`${day.date}: ${formatINR(day.revenue)} (${day.orders} orders)`}
                        />
                        <span className="text-[10px] text-neutral/70 font-mono">{day.date.slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-base-100 border border-base-300 rounded-xl p-8 text-center text-sm text-neutral/70">
                  No paid orders in the last 7 days yet.
                </div>
              )}
            </div>

            {/* Orders by Status & Top Products */}
            <div className="lg:col-span-5 bg-base-200/85 border border-base-300 rounded-2xl p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold text-neutral">Orders by Status</h2>
              {Object.keys(stats.ordersByStatus).length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(stats.ordersByStatus).map(([status, count]) => (
                    <Link
                      key={status}
                      href={`/${adminPath}/orders`}
                      className="badge badge-lg bg-base-100 border-base-300 hover:border-primary capitalize"
                    >
                      {status}: <strong className="ml-1">{count}</strong>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral/70">No orders placed yet.</p>
              )}

              <h3 className="font-heading text-lg font-bold text-neutral pt-2">Top Products</h3>
              {stats.topProducts.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {stats.topProducts.map((p) => (
                    <li key={p.name} className="flex justify-between gap-2 border-b border-base-300 pb-1.5">
                      <span className="truncate">{p.name}</span>
                      <span className="font-semibold shrink-0 text-xs sm:text-sm">
                        {p.unitsSold} sold · {formatINR(p.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-neutral/70">Sales rankings will appear after paid orders.</p>
              )}
            </div>
          </div>

          {/* Low Stock Alerts */}
          {stats.lowStockProducts.length > 0 ? (
            <div className="bg-warning/15 border border-warning rounded-2xl p-5 space-y-3">
              <h2 className="font-heading text-lg font-bold text-neutral flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-secondary shrink-0" />
                Low Stock Alerts (≤ 5 units)
              </h2>
              <div className="flex flex-wrap gap-2">
                {stats.lowStockProducts.map((item) => (
                  <Link
                    key={item._id}
                    href={`/${adminPath}/products`}
                    className="badge badge-lg bg-base-100 border-warning text-neutral hover:bg-warning/20"
                  >
                    {item.name} — <strong className="ml-1 text-error">{item.stock} left</strong>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {/* Recent Orders */}
          <div className="bg-base-200/85 border border-base-300 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-bold text-neutral">Recent Orders</h2>
              <Link href={`/${adminPath}/orders`} className="btn btn-xs btn-primary rounded-lg">
                Manage Orders
              </Link>
            </div>
            {stats.recentOrders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentOrders.map((o) => (
                      <tr key={o._id} className="hover:bg-base-100/60">
                        <td className="font-semibold font-mono text-xs">{o.orderNumber}</td>
                        <td>{o.customer.name}</td>
                        <td className="font-semibold">{formatINR(o.total)}</td>
                        <td>
                          <span className="badge badge-sm bg-base-100 border-base-300 capitalize">
                            {o.status}
                          </span>
                        </td>
                        <td className="text-xs text-neutral/75">
                          {new Date(o.createdAt).toLocaleDateString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-base-100 border border-base-300 rounded-xl p-8 text-center text-sm text-neutral/70">
                No customer orders yet.
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
