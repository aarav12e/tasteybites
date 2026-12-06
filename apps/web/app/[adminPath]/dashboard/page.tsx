"use client";

import { formatINR, type OrderDTO } from "@tasteiy/shared";
import { AlertTriangle, IndianRupee, MessageSquare, PackageCheck, ShoppingBag } from "lucide-react";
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
        <div className="space-y-8">
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="stat bg-base-200 border border-base-300 rounded-box">
              <div className="stat-figure text-secondary">
                <IndianRupee className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Total Paid Revenue</div>
              <div className="stat-value text-2xl text-neutral">{formatINR(stats.totalRevenue)}</div>
              <div className="stat-desc">{stats.paidOrders} paid orders</div>
            </div>

            <div className="stat bg-base-200 border border-base-300 rounded-box">
              <div className="stat-figure text-accent">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Published Snacks</div>
              <div className="stat-value text-2xl text-neutral">
                {stats.publishedProducts} / {stats.totalProducts}
              </div>
              <div className="stat-desc">{stats.totalBlogs} blog articles</div>
            </div>

            <div className="stat bg-base-200 border border-base-300 rounded-box">
              <div className="stat-figure text-primary">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Pending Moderation</div>
              <div className="stat-value text-2xl text-neutral">{stats.pendingTestimonials}</div>
              <div className="stat-desc">{stats.unreadContacts} unread contact messages</div>
            </div>

            <div className="stat bg-base-200 border border-base-300 rounded-box">
              <div className="stat-figure text-secondary">
                <PackageCheck className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Newsletter Subscribers</div>
              <div className="stat-value text-2xl text-neutral">{stats.subscriberCount}</div>
              <div className="stat-desc">Ready for campaign export</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 7-day Revenue Chart */}
            <div className="lg:col-span-7 bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold text-neutral">7-Day Revenue</h2>
              {stats.dailyRevenue.length > 0 ? (
                <div className="flex items-end gap-3 h-48 pt-4">
                  {stats.dailyRevenue.map((day) => {
                    const heightPct = Math.max(8, Math.round((day.revenue / maxRev) * 100));
                    return (
                      <div key={day.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <span className="text-[10px] font-semibold text-neutral">
                          {formatINR(day.revenue)}
                        </span>
                        <div
                          className="w-full max-w-[44px] bg-primary rounded-t-lg transition-all"
                          style={{ height: `${heightPct}%` }}
                          title={`${day.date}: ${formatINR(day.revenue)} (${day.orders} orders)`}
                        />
                        <span className="text-[10px] text-neutral/70">{day.date.slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-neutral/70 py-10 text-center">
                  No paid orders in the last 7 days yet.
                </p>
              )}
            </div>

            {/* Orders by Status & Top Products */}
            <div className="lg:col-span-5 bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold text-neutral">Orders by Status</h2>
              <div className="flex flex-wrap gap-2">
                {Object.entries(stats.ordersByStatus).map(([status, count]) => (
                  <span key={status} className="badge badge-lg bg-base-100 border-base-300 capitalize">
                    {status}: <strong className="ml-1">{count}</strong>
                  </span>
                ))}
              </div>

              <h3 className="font-heading text-lg font-bold text-neutral pt-2">Top Products</h3>
              {stats.topProducts.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {stats.topProducts.map((p) => (
                    <li key={p.name} className="flex justify-between border-b border-base-300 pb-1.5">
                      <span className="truncate pr-2">{p.name}</span>
                      <span className="font-semibold shrink-0">
                        {p.unitsSold} sold ({formatINR(p.revenue)})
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
            <div className="bg-warning/15 border border-warning rounded-box p-5 space-y-3">
              <h2 className="font-heading text-lg font-bold text-neutral flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-secondary" />
                Low Stock Alerts (≤ 5 units)
              </h2>
              <div className="flex flex-wrap gap-2">
                {stats.lowStockProducts.map((item) => (
                  <Link
                    key={item._id}
                    href={`/${adminPath}/products`}
                    className="badge badge-lg bg-base-100 border-warning text-neutral"
                  >
                    {item.name} — <strong className="ml-1 text-error">{item.stock} left</strong>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {/* Recent Orders */}
          <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-neutral">Recent Orders</h2>
              <Link href={`/${adminPath}/orders`} className="btn btn-xs btn-primary">
                Manage Orders
              </Link>
            </div>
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
                    <tr key={o._id}>
                      <td className="font-semibold">{o.orderNumber}</td>
                      <td>{o.customer.name}</td>
                      <td>{formatINR(o.total)}</td>
                      <td>
                        <span className="badge badge-sm capitalize">{o.status}</span>
                      </td>
                      <td className="text-xs">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
