"use client";

import { formatINR, orderStatusValues, type OrderDTO, type OrderStatus } from "@tasteiy/shared";
import { RotateCcw, Save } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function AdminOrdersPage() {
  const { adminPath } = useParams<{ adminPath: string }>();
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>("packed");
  const [carrier, setCarrier] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");

  const query = statusFilter ? `?status=${statusFilter}&limit=30` : "?limit=30";
  const { data, isLoading, mutate } = useSWR(`/admin/orders${query}`, (url) =>
    apiFetch<OrderDTO[]>(url, { isAdmin: true })
  );
  const orders = data?.data || [];

  const openEditor = (order: OrderDTO) => {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setCarrier(order.tracking?.carrier || "");
    setTrackingId(order.tracking?.trackingId || "");
    setTrackingUrl(order.tracking?.url || "");
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;
    try {
      await apiFetch(`/admin/orders/${selectedOrder._id}`, {
        method: "PATCH",
        isAdmin: true,
        body: JSON.stringify({
          status: nextStatus,
          tracking: { carrier, trackingId, url: trackingUrl },
        }),
      });
      notify.success(`Order ${selectedOrder.orderNumber} updated`);
      setSelectedOrder(null);
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to update order");
    }
  };

  const handleRefund = async (order: OrderDTO) => {
    if (!window.confirm(`Issue full Razorpay refund of ${formatINR(order.total)} for ${order.orderNumber}?`)) {
      return;
    }
    try {
      await apiFetch(`/admin/orders/${order._id}/refund`, {
        method: "POST",
        isAdmin: true,
        body: JSON.stringify({ reason: "Admin initiated refund" }),
      });
      notify.success("Refund processed via Razorpay");
      setSelectedOrder(null);
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Refund failed");
    }
  };

  return (
    <AdminShell adminPath={adminPath} title="Orders & Fulfillment">
      <div className="flex flex-wrap gap-3 items-center">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select select-sm select-bordered bg-base-200"
        >
          <option value="">All Order Statuses</option>
          {orderStatusValues.map((st) => (
            <option key={st} value={st} className="capitalize">
              {st}
            </option>
          ))}
        </select>
      </div>

      {selectedOrder ? (
        <div className="bg-base-200 border border-primary rounded-box p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-heading text-xl font-bold text-neutral">
              Manage {selectedOrder.orderNumber} — {selectedOrder.customer.name}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="btn btn-xs btn-ghost"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Order Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                className="select select-bordered w-full bg-base-100 mt-1"
              >
                {orderStatusValues.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text text-xs font-medium">Courier Carrier</label>
              <input
                type="text"
                placeholder="Delhivery / BlueDart"
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Tracking ID</label>
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Tracking URL</label>
              <input
                type="url"
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={handleUpdateOrder} className="btn btn-primary btn-sm gap-1.5">
              <Save className="w-4 h-4" /> Save &amp; Notify Customer
            </button>
            {selectedOrder.payment?.status === "paid" ? (
              <button
                type="button"
                onClick={() => handleRefund(selectedOrder)}
                className="btn btn-error btn-outline btn-sm gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Issue Razorpay Refund
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (
        <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-box">
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="font-semibold">{order.orderNumber}</td>
                  <td>
                    <p className="font-medium">{order.customer.name}</p>
                    <p className="text-xs text-neutral/70">
                      {order.shippingAddress.city}, {order.shippingAddress.pincode}
                    </p>
                  </td>
                  <td className="text-xs">{order.items.length} item(s)</td>
                  <td className="font-semibold">{formatINR(order.total)}</td>
                  <td>
                    <span className="badge badge-sm uppercase">{order.payment.status}</span>
                  </td>
                  <td>
                    <span className="badge badge-sm bg-primary/25 text-neutral capitalize">
                      {order.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => openEditor(order)}
                      className="btn btn-xs btn-primary"
                    >
                      Manage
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
