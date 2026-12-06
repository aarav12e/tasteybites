"use client";

import type { TestimonialDTO } from "@tasteiy/shared";
import { BadgeCheck, Check, Sparkles, Star, Trash2, X } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function AdminTestimonialsPage() {
  const { adminPath } = useParams<{ adminPath: string }>();
  const [statusFilter, setStatusFilter] = useState("");

  const query = statusFilter ? `?status=${statusFilter}&limit=40` : "?limit=40";
  const { data, isLoading, mutate } = useSWR(`/admin/testimonials${query}`, (url) =>
    apiFetch<TestimonialDTO[]>(url, { isAdmin: true })
  );
  const items = data?.data || [];

  const updateItem = async (
    id: string,
    payload: { status?: "pending" | "approved" | "rejected"; isFeatured?: boolean }
  ) => {
    try {
      await apiFetch(`/admin/testimonials/${id}`, {
        method: "PATCH",
        isAdmin: true,
        body: JSON.stringify(payload),
      });
      notify.success("Testimonial updated");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm("Permanently delete this testimonial?")) return;
    try {
      await apiFetch(`/admin/testimonials/${id}`, { method: "DELETE", isAdmin: true });
      notify.success("Deleted");
      await mutate();
    } catch {
      notify.error("Delete failed");
    }
  };

  return (
    <AdminShell adminPath={adminPath} title="Testimonials & Suggestions Moderation">
      <div className="flex gap-2">
        {["", "pending", "approved", "rejected"].map((st) => (
          <button
            key={st || "all"}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`btn btn-sm capitalize ${
              statusFilter === st ? "btn-primary" : "btn-outline border-base-300"
            }`}
          >
            {st || "All"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="bg-base-200 border border-base-300 rounded-box p-5 flex flex-col md:flex-row justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-neutral">{item.name}</span>
                  <span className="text-xs text-neutral/70">({item.city})</span>
                  <span className="badge badge-sm capitalize">{item.type}</span>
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
                </div>
                <p className="text-sm text-neutral/90">&ldquo;{item.message}&rdquo;</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => updateItem(item._id, { status: "approved" })}
                  className="btn btn-xs btn-accent text-white gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateItem(item._id, { status: "rejected" })}
                  className="btn btn-xs btn-outline gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
                <button
                  type="button"
                  onClick={() => updateItem(item._id, { isFeatured: !item.isFeatured })}
                  className={`btn btn-xs gap-1 ${
                    item.isFeatured ? "btn-primary" : "btn-ghost border border-base-300"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {item.isFeatured ? "Featured" : "Feature"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(item._id)}
                  className="btn btn-xs btn-ghost text-error"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
