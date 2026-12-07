"use client";

import type { TestimonialDTO } from "@tasteiy/shared";
import { BadgeCheck, Check, Search, Sparkles, Star, Trash2, X } from "lucide-react";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function AdminTestimonialsPage() {
  const { adminPath } = useParams<{ adminPath: string }>();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const query = statusFilter ? `?status=${statusFilter}&limit=50` : "?limit=50";
  const { data, isLoading, mutate } = useSWR(`/admin/testimonials${query}`, (url) =>
    apiFetch<TestimonialDTO[]>(url, { isAdmin: true })
  );
  const items = useMemo(() => data?.data || [], [data]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.city.toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
    );
  }, [items, search]);

  const updateItem = async (
    id: string,
    payload: { status?: "pending" | "approved" | "rejected"; isFeatured?: boolean }
  ) => {
    setBusyId(id);
    try {
      await apiFetch(`/admin/testimonials/${id}`, {
        method: "PATCH",
        isAdmin: true,
        body: JSON.stringify(payload),
      });
      notify.success("Review updated");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm("Permanently delete this testimonial?")) return;
    setBusyId(id);
    try {
      await apiFetch(`/admin/testimonials/${id}`, { method: "DELETE", isAdmin: true });
      notify.success("Review deleted");
      await mutate();
    } catch {
      notify.error("Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell adminPath={adminPath} title="Testimonials & Suggestions Moderation">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-base-200 border border-base-300 rounded-2xl p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviews by name, city, or message..."
            className="input input-sm input-bordered w-full pl-9 bg-base-100"
          />
        </div>

        <div className="join">
          {["", "pending", "approved", "rejected"].map((st) => (
            <button
              key={st || "all"}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`btn btn-xs join-item capitalize ${
                statusFilter === st ? "btn-primary" : "btn-ghost bg-base-100"
              }`}
            >
              {st || "All"}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : filteredItems.length === 0 ? (
        <div className="bg-base-200 border border-base-300 rounded-2xl p-10 text-center space-y-2">
          <p className="font-heading text-xl text-neutral">No matching reviews</p>
          <p className="text-xs text-neutral/70">
            Customer feedback and product suggestions will appear here for moderation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const isBusy = busyId === item._id;
            return (
              <div
                key={item._id}
                className="bg-base-200/85 border border-base-300 rounded-2xl p-5 flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-neutral">{item.name}</span>
                    <span className="text-xs text-neutral/70">({item.city})</span>
                    <span className="badge badge-sm bg-base-100 border-base-300 capitalize">
                      {item.type}
                    </span>
                    <span
                      className={`badge badge-sm capitalize border-none ${
                        item.status === "approved"
                          ? "bg-accent text-white"
                          : item.status === "rejected"
                            ? "bg-error text-white"
                            : "bg-warning text-neutral"
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.verifiedBuyer ? (
                      <span className="inline-flex items-center gap-1 text-xs text-accent font-medium">
                        <BadgeCheck className="w-3.5 h-3.5" /> Verified Buyer
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold">
                      <Star className="w-3.5 h-3.5 fill-primary text-primary" /> {item.rating}/5
                    </span>
                    <span className="text-[11px] text-neutral/55">
                      · {new Date(item.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="font-prose text-sm text-neutral/90 leading-relaxed">
                    &ldquo;{item.message}&rdquo;
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-center">
                  <button
                    type="button"
                    disabled={isBusy || item.status === "approved"}
                    onClick={() => updateItem(item._id, { status: "approved" })}
                    className="btn btn-xs btn-accent text-white rounded-lg gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || item.status === "rejected"}
                    onClick={() => updateItem(item._id, { status: "rejected" })}
                    className="btn btn-xs btn-outline rounded-lg gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => updateItem(item._id, { isFeatured: !item.isFeatured })}
                    className={`btn btn-xs rounded-lg gap-1 ${
                      item.isFeatured ? "btn-primary" : "btn-ghost border border-base-300 bg-base-100"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {item.isFeatured ? "Featured" : "Feature"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => deleteItem(item._id)}
                    className="btn btn-xs btn-ghost text-error"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}
