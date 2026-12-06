"use client";

import { formatINR, type CouponDTO } from "@tasteiy/shared";
import { Plus, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import { FormEvent, useState } from "react";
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
  const coupons = data?.data || [];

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
          code: code.toUpperCase(),
          type,
          value: Number(value),
          minOrder: Number(minOrder),
          maxDiscount: maxDiscount ? Number(maxDiscount) : null,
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
    await apiFetch(`/admin/coupons/${c._id}`, {
      method: "PUT",
      isAdmin: true,
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    notify.success("Coupon updated");
    await mutate();
  };

  const deleteCoupon = async (id: string) => {
    if (!window.confirm("Delete this coupon?")) return;
    await apiFetch(`/admin/coupons/${id}`, { method: "DELETE", isAdmin: true });
    notify.success("Coupon deleted");
    await mutate();
  };

  return (
    <AdminShell adminPath={adminPath} title="Coupons & Festival Discounts">
      <form
        onSubmit={handleCreate}
        className="bg-base-200 border border-base-300 rounded-box p-6 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label className="label-text text-xs font-medium">Code *</label>
          <input
            type="text"
            required
            placeholder="DIWALI15"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="input input-sm input-bordered w-full bg-base-100 mt-1 uppercase"
          />
        </div>
        <div>
          <label className="label-text text-xs font-medium">Type</label>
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
          <label className="label-text text-xs font-medium">Value</label>
          <input
            type="number"
            min={1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="input input-sm input-bordered w-full bg-base-100 mt-1"
          />
        </div>
        <div>
          <label className="label-text text-xs font-medium">Min Order (₹)</label>
          <input
            type="number"
            min={0}
            value={minOrder}
            onChange={(e) => setMinOrder(Number(e.target.value))}
            className="input input-sm input-bordered w-full bg-base-100 mt-1"
          />
        </div>
        <div>
          <label className="label-text text-xs font-medium">Max Cap (₹)</label>
          <input
            type="number"
            min={0}
            value={maxDiscount}
            onChange={(e) => setMaxDiscount(Number(e.target.value))}
            className="input input-sm input-bordered w-full bg-base-100 mt-1"
          />
        </div>
        <button type="submit" disabled={saving} className="btn btn-sm btn-primary gap-1">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {isLoading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : (
        <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-box">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Used</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="font-bold">{c.code}</td>
                  <td>{c.type === "percent" ? `${c.value}%` : formatINR(c.value)}</td>
                  <td>{formatINR(c.minOrder)}</td>
                  <td>{c.usedCount}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`badge badge-sm cursor-pointer border-none ${
                        c.isActive ? "bg-accent text-white" : "bg-base-300"
                      }`}
                    >
                      {c.isActive ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c._id)}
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
