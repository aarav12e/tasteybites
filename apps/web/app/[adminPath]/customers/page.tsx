"use client";

import { formatINR } from "@tasteiy/shared";
import {
  Award,
  Download,
  IndianRupee,
  MapPin,
  Phone,
  Repeat,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";

interface CrmCustomer {
  email: string;
  name: string;
  phone: string;
  city: string;
  state: string;
  pincode: string;
  avatar: string;
  isRegistered: boolean;
  totalOrders: number;
  paidOrders: number;
  lifetimeSpend: number;
  firstOrderAt: string | null;
  lastOrderAt: string | null;
}

interface TopCity {
  city: string;
  state: string;
  orders: number;
  revenue: number;
  customerCount: number;
  pincodes: string[];
}

interface CustomerCrmPayload {
  summary: {
    totalCustomers: number;
    registeredUsers: number;
    repeatBuyers: number;
    averageLifetimeSpend: number;
  };
  customers: CrmCustomer[];
  topCities: TopCity[];
}

export default function AdminCustomersPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data, isLoading } = useSWR("/admin/customers", (url) =>
    apiFetch<CustomerCrmPayload>(url, { isAdmin: true })
  );
  const crm = data?.data;

  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<"all" | "repeat" | "registered">("all");
  const [cityFilter, setCityFilter] = useState("");

  const filteredCustomers = useMemo(() => {
    const list = crm?.customers || [];
    const q = search.trim().toLowerCase();
    return list.filter((c) => {
      if (segment === "repeat" && c.paidOrders < 2) return false;
      if (segment === "registered" && !c.isRegistered) return false;
      if (cityFilter && c.city.toLowerCase() !== cityFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.pincode.toLowerCase().includes(q)
      );
    });
  }, [crm, search, segment, cityFilter]);

  const maxCityRevenue = useMemo(
    () => Math.max(1, ...(crm?.topCities.map((c) => c.revenue) || [1])),
    [crm]
  );

  const exportCsv = () => {
    if (!crm) return;
    const rows = [
      ["Name", "Email", "Phone", "City", "State", "Pincode", "Paid Orders", "Total Orders", "Lifetime Spend", "Registered"],
      ...filteredCustomers.map((c) => [
        `"${c.name.replace(/"/g, '""')}"`,
        c.email,
        c.phone,
        `"${c.city}"`,
        `"${c.state}"`,
        c.pincode,
        String(c.paidOrders),
        String(c.totalOrders),
        String(c.lifetimeSpend),
        c.isRegistered ? "Yes" : "Guest",
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasteiy-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell adminPath={adminPath} title="Customer CRM & Top Cities">
      {isLoading || !crm ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (
        <div className="space-y-7">
          {/* KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="stat bg-base-200/85 border border-base-300 rounded-2xl">
              <div className="stat-figure text-secondary">
                <Users className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Total Customers</div>
              <div className="stat-value text-2xl text-neutral">{crm.summary.totalCustomers}</div>
              <div className="stat-desc">Unique buyers &amp; accounts</div>
            </div>

            <div className="stat bg-base-200/85 border border-base-300 rounded-2xl">
              <div className="stat-figure text-primary">
                <Repeat className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Repeat Buyers</div>
              <div className="stat-value text-2xl text-neutral">{crm.summary.repeatBuyers}</div>
              <div className="stat-desc">2+ paid orders</div>
            </div>

            <div className="stat bg-base-200/85 border border-base-300 rounded-2xl">
              <div className="stat-figure text-accent">
                <UserCheck className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Registered Accounts</div>
              <div className="stat-value text-2xl text-neutral">{crm.summary.registeredUsers}</div>
              <div className="stat-desc">Signed in with Google/Email</div>
            </div>

            <div className="stat bg-base-200/85 border border-base-300 rounded-2xl">
              <div className="stat-figure text-secondary">
                <IndianRupee className="w-7 h-7" />
              </div>
              <div className="stat-title text-xs">Avg. Customer Spend</div>
              <div className="stat-value text-2xl text-neutral">
                {formatINR(crm.summary.averageLifetimeSpend)}
              </div>
              <div className="stat-desc">Across paying customers</div>
            </div>
          </div>

          {/* Top Cities & Pincodes Panel */}
          <section className="bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-xl font-bold text-neutral flex items-center gap-2">
                <MapPin className="w-5 h-5 text-secondary" />
                Top Ordering Cities &amp; Pincodes
              </h2>
              {cityFilter ? (
                <button
                  type="button"
                  onClick={() => setCityFilter("")}
                  className="btn btn-xs btn-ghost text-secondary"
                >
                  Clear city filter ({cityFilter})
                </button>
              ) : (
                <span className="text-xs text-neutral/65">Click any city to filter customers</span>
              )}
            </div>

            {crm.topCities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {crm.topCities.map((c) => {
                  const pct = Math.max(8, Math.round((c.revenue / maxCityRevenue) * 100));
                  const isActive = cityFilter.toLowerCase() === c.city.toLowerCase();
                  return (
                    <button
                      key={`${c.city}-${c.state}`}
                      type="button"
                      onClick={() => setCityFilter(isActive ? "" : c.city)}
                      className={`text-left bg-base-100 border rounded-xl p-4 space-y-2 transition-all ${
                        isActive
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-base-300 hover:border-primary/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-heading font-bold text-neutral">{c.city}</p>
                          <p className="text-[11px] text-neutral/65">{c.state}</p>
                        </div>
                        <span className="font-semibold text-sm text-secondary">
                          {formatINR(c.revenue)}
                        </span>
                      </div>

                      <div className="h-1.5 w-full rounded-full bg-base-200 overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-neutral/75">
                        <span>
                          {c.orders} {c.orders === 1 ? "order" : "orders"} · {c.customerCount}{" "}
                          {c.customerCount === 1 ? "buyer" : "buyers"}
                        </span>
                      </div>

                      {c.pincodes.length > 0 ? (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {c.pincodes.map((pin) => (
                            <span
                              key={pin}
                              className="px-2 py-0.5 rounded-md bg-base-200 text-[10px] font-mono text-neutral/80"
                            >
                              {pin}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-neutral/70">
                City demand insights will appear once orders arrive.
              </p>
            )}
          </section>

          {/* Customer Directory */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-base-200 border border-base-300 rounded-2xl p-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email, phone, city, or pincode..."
                  className="input input-sm input-bordered w-full pl-9 bg-base-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="join">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "repeat", label: "Repeat Buyers" },
                      { id: "registered", label: "Registered" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSegment(tab.id)}
                      className={`btn btn-xs join-item ${
                        segment === tab.id ? "btn-primary" : "btn-ghost bg-base-100"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={exportCsv}
                  className="btn btn-xs btn-outline rounded-lg gap-1 bg-base-100"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="bg-base-200 border border-base-300 rounded-2xl p-10 text-center text-sm text-neutral/70">
                No customers match your current filter.
              </div>
            ) : (
              <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-2xl">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Contact</th>
                      <th>Location</th>
                      <th>Orders</th>
                      <th>Lifetime Spend</th>
                      <th>Last Activity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((c) => {
                      const cleanPhone = c.phone.replace(/\D/g, "");
                      const waPhone =
                        cleanPhone.length === 10
                          ? `91${cleanPhone}`
                          : cleanPhone.length >= 11
                            ? cleanPhone
                            : "";
                      return (
                        <tr key={c.email} className="hover:bg-base-100/60">
                          <td>
                            <div className="flex items-center gap-2.5 min-w-[180px]">
                              <div className="w-9 h-9 rounded-full bg-primary/25 text-neutral font-heading font-bold flex items-center justify-center shrink-0">
                                {c.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-neutral flex items-center gap-1.5">
                                  <span>{c.name}</span>
                                  {c.paidOrders >= 2 ? (
                                    <span
                                      title="Repeat Buyer"
                                      className="inline-flex items-center gap-0.5 badge badge-xs bg-primary text-primary-content border-none"
                                    >
                                      <Award className="w-2.5 h-2.5" /> Repeat
                                    </span>
                                  ) : null}
                                </p>
                                <p className="text-[11px] text-neutral/65">
                                  {c.isRegistered ? "Registered Account" : "Guest Checkout"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="text-xs">
                            <p className="text-neutral font-medium">{c.email}</p>
                            {c.phone ? (
                              <div className="flex items-center gap-1.5 text-neutral/75">
                                <Phone className="w-3 h-3" />
                                <span>{c.phone}</span>
                                {waPhone ? (
                                  <a
                                    href={`https://wa.me/${waPhone}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-accent font-semibold hover:underline ml-1"
                                  >
                                    WhatsApp
                                  </a>
                                ) : null}
                              </div>
                            ) : null}
                          </td>
                          <td className="text-xs">
                            {c.city ? (
                              <>
                                <p className="font-medium text-neutral">
                                  {c.city}
                                  {c.state ? `, ${c.state}` : ""}
                                </p>
                                {c.pincode ? (
                                  <p className="font-mono text-[11px] text-neutral/65">{c.pincode}</p>
                                ) : null}
                              </>
                            ) : (
                              <span className="text-neutral/50">—</span>
                            )}
                          </td>
                          <td className="text-xs whitespace-nowrap">
                            <strong>{c.paidOrders}</strong> paid / {c.totalOrders} total
                          </td>
                          <td className="font-semibold whitespace-nowrap text-neutral">
                            {formatINR(c.lifetimeSpend)}
                          </td>
                          <td className="text-xs text-neutral/70 whitespace-nowrap">
                            {c.lastOrderAt
                              ? new Date(c.lastOrderAt).toLocaleDateString("en-IN")
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
