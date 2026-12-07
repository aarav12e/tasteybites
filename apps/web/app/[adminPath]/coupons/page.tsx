"use client";

import { formatINR, type CouponDTO } from "@tasteiy/shared";
import { Copy, Plus, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function AdminCouponsPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data, isLoading, mutate } = useSWR("/admin/coupons", (url) =>
    apiFetch<CouponDTO[]>(url, { isAdmin: true })
  );
  const coupons = useMemo(() => data?.data || [], [data]);

  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState(10);
  const [minOrder, setMinOrder] = useState(499);
  const [maxDiscount, setMaxDiscount] = useState(200);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/admin/coupons", {
        method: "POST",
        isAdmin: true,
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type,
          value: Number(value),
          minOrder: Number(minOrder),
          maxDiscount: maxDiscount > 0 ? Number(maxDiscount) : null,
          isActive: true,
        }),
      });
      notify.success("Coupon created");
      setCode("");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to create coupon");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: CouponDTO) => {
    try {
      await apiFetch(`/admin/coupons/${c._id}`, {
        method: "PUT",
        isAdmin: true,
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      notify.success(c.isActive ? "Coupon paused" : "Coupon activated");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Could not update coupon");
    }
  };

  const deleteCoupon = async (id: string) => {
    if (!window.confirm("Delete this coupon?")) return;
    try {
      await apiFetch(`/admin/coupons/${id}`, { method: "DELETE", isAdmin: true });
      notify.success("Coupon deleted");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Could not delete coupon");
    }
  };

  const copyCode = async (couponCode: string) => {
    try {
      await navigator.clipboard.writeText(couponCode);
      notify.success(`Copied ${couponCode}`);
    } catch {
      notify.error("Could not copy code");
    }
  };

  return (
    <AdminShell adminPath={adminPath} title="Coupons & Festival Discounts">
      <form
        onSubmit={handleCreate}
        className="bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-heading text-lg font-bold text-neutral">Create New Coupon</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div>
            <label className="label-text text-xs font-medium block">Code *</label>
            <input
              type="text"
              required
              placeholder="DIWALI15"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="input input-sm input-bordered w-full bg-base-100 mt-1 uppercase font-mono"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium block">Discount Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "percent" | "flat")}
              className="select select-sm select-bordered w-full bg-base-100 mt-1"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
          </div>
          <div>
            <label className="label-text text-xs font-medium block">
              Value ({type === "percent" ? "%" : "₹"})
            </label>
            <input
              type="number"
              min={1}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="input input-sm input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium block">Min Order (₹)</label>
            <input
              type="number"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(Number(e.target.value))}
              className="input input-sm input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium block">Max Cap (₹, 0=none)</label>
            <input
              type="number"
              min={0}
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(Number(e.target.value))}
              className="input input-sm input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-sm btn-primary rounded-xl gap-1.5 w-full whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{saving ? "Adding..." : "Add Coupon"}</span>
          </button>
        </div>
      </form>

      {isLoading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : coupons.length === 0 ? (
        <div className="bg-base-200 border border-base-300 rounded-2xl p-10 text-center text-sm text-neutral/70">
          No festival coupons created yet. Add one above to offer checkout discounts.
        </div>
      ) : (
        <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-2xl">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Max Cap</th>
                <th>Used</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c._id} className="hover:bg-base-100/60">
                  <td>
                    <button
                      type="button"
                      onClick={() => copyCode(c.code)}
                      title="Click to copy coupon code"
                      className="inline-flex items-center gap-1.5 font-mono font-bold text-neutral hover:text-secondary"
                    >
                      <span>{c.code}</span>
                      <Copy className="w-3 h-3 opacity-60" />
                    </button>
                  </td>
                  <td className="font-semibold">
                    {c.type === "percent" ? `${c.value}%` : formatINR(c.value)}
                  </td>
                  <td>{formatINR(c.minOrder)}</td>
                  <td className="text-xs text-neutral/75">
                    {c.maxDiscount ? formatINR(c.maxDiscount) : "No cap"}
                  </td>
                  <td>{c.usedCount}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      title="Click to pause or activate"
                      className={`badge badge-sm cursor-pointer border-none ${
                        c.isActive ? "bg-accent text-white" : "bg-base-300 text-neutral"
                      }`}
                    >
                      {c.isActive ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c._id)}
                      aria-label={`Delete ${c.code}`}
                      className="btn btn-xs btn-ghost text-error"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
