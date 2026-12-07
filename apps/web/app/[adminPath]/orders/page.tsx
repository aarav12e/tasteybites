"use client";

import {
  formatINR,
  orderStatusValues,
  toGoogleMapsHref,
  type OrderDTO,
  type OrderStatus,
  type StoreSettingsDTO,
} from "@tasteiy/shared";
import {
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
  Package,
  Phone,
  Printer,
  RotateCcw,
  Save,
  Search,
  X,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrderPackingSlip } from "@/components/admin/OrderPackingSlip";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

function paymentBadgeClass(status: OrderDTO["payment"]["status"]) {
  if (status === "paid") return "bg-accent text-white";
  if (status === "refunded") return "bg-info text-white";
  if (status === "failed") return "bg-error text-white";
  return "bg-warning/30 text-neutral";
}

export default function AdminOrdersPage() {
  const { adminPath } = useParams<{ adminPath: string }>();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>("packed");
  const [carrier, setCarrier] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const [printingOrder, setPrintingOrder] = useState<OrderDTO | null>(null);

  const query = statusFilter ? `?status=${statusFilter}&limit=50` : "?limit=50";
  const { data, isLoading, mutate } = useSWR(`/admin/orders${query}`, (url) =>
    apiFetch<OrderDTO[]>(url, { isAdmin: true })
  );
  const { data: settingsRes } = useSWR("/admin/settings", (url) =>
    apiFetch<StoreSettingsDTO>(url, { isAdmin: true })
  );
  const orders = useMemo(() => data?.data || [], [data]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.shippingAddress.pincode.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const openEditor = (order: OrderDTO) => {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setCarrier(order.tracking?.carrier || "");
    setTrackingId(order.tracking?.trackingId || "");
    setTrackingUrl(order.tracking?.url || "");
  };

  const copyShippingAddress = async (order: OrderDTO) => {
    const addr = order.shippingAddress;
    const text = [
      order.customer.name,
      `Phone: ${order.customer.phone}`,
      addr.line1,
      addr.line2,
      `${addr.city}, ${addr.state} - ${addr.pincode}`,
      addr.gpsLocation ? `GPS Pin: ${toGoogleMapsHref(addr.gpsLocation) || addr.gpsLocation}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      notify.success("Shipping address copied!");
    } catch {
      notify.error("Could not copy address");
    }
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;
    setSaving(true);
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
    } finally {
      setSaving(false);
    }
  };

  const handleRefund = async (order: OrderDTO) => {
    if (
      !window.confirm(
        `Issue full Razorpay refund of ${formatINR(order.total)} for ${order.orderNumber}?`
      )
    ) {
      return;
    }
    setRefunding(true);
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
    } finally {
      setRefunding(false);
    }
  };

  const handlePrintSlip = (order: OrderDTO) => {
    setPrintingOrder(order);
    const cleanup = () => {
      setPrintingOrder(null);
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 60);
    });
  };

  return (
    <>
      <div className="print:hidden">
        <AdminShell adminPath={adminPath} title="Orders & Fulfillment">
      {/* Search + Status Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-base-200 border border-base-300 rounded-2xl p-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order #, customer name, email, phone, or pincode..."
            className="input input-sm input-bordered w-full pl-9 bg-base-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select select-sm select-bordered bg-base-100 capitalize"
        >
          <option value="">All Order Statuses</option>
          {orderStatusValues.map((st) => (
            <option key={st} value={st} className="capitalize">
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Expanded Order Packing & Tracking Panel */}
      {selectedOrder ? (
        <div className="bg-base-200 border-2 border-primary/60 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-3 border-b border-base-300 pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Order Packing &amp; Dispatch
              </p>
              <h2 className="font-heading text-xl font-bold text-neutral">
                {selectedOrder.orderNumber} — {selectedOrder.customer.name}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePrintSlip(selectedOrder)}
                className="btn btn-xs btn-outline bg-base-100 rounded-lg gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Packing Slip / Invoice
              </button>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="btn btn-xs btn-ghost gap-1"
              >
                <X className="w-4 h-4" /> Close
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Customer & Address Card */}
            <div className="lg:col-span-5 bg-base-100 border border-base-300 rounded-2xl p-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-neutral flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-secondary" /> Delivery Address
                </h3>
                <button
                  type="button"
                  onClick={() => copyShippingAddress(selectedOrder)}
                  className="btn btn-xs btn-outline gap-1 rounded-lg"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="text-xs space-y-1 text-neutral/85 leading-relaxed">
                <p className="font-semibold text-neutral text-sm">{selectedOrder.customer.name}</p>
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-neutral/55" />
                  <span>{selectedOrder.customer.phone}</span>
                  <span>·</span>
                  <span className="truncate">{selectedOrder.customer.email}</span>
                </p>
                <p className="pt-1">
                  {selectedOrder.shippingAddress.line1}
                  {selectedOrder.shippingAddress.line2
                    ? `, ${selectedOrder.shippingAddress.line2}`
                    : ""}
                </p>
                <p>
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} —{" "}
                  <strong className="font-mono">{selectedOrder.shippingAddress.pincode}</strong>
                </p>
                {(() => {
                  const gpsHref = toGoogleMapsHref(selectedOrder.shippingAddress.gpsLocation);
                  return gpsHref ? (
                    <a
                      href={gpsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary/15 border border-primary/40 px-2.5 py-1 text-[11px] font-semibold text-neutral hover:bg-primary/25 mt-1"
                    >
                      <Navigation className="w-3.5 h-3.5 text-secondary" />
                      <span>Open Customer GPS Pin</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : null;
                })()}
                {selectedOrder.notes ? (
                  <p className="mt-2 rounded-lg bg-base-200 px-2.5 py-1.5 text-neutral">
                    <strong>Note:</strong> {selectedOrder.notes}
                  </p>
                ) : null}
                {selectedOrder.payment?.razorpayPaymentId ? (
                  <p className="text-[11px] font-mono text-neutral/60 pt-1">
                    Razorpay ID: {selectedOrder.payment.razorpayPaymentId}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Items Summary Card */}
            <div className="lg:col-span-7 bg-base-100 border border-base-300 rounded-2xl p-4 space-y-3">
              <h3 className="font-heading font-bold text-neutral text-sm flex items-center gap-1.5">
                <Package className="w-4 h-4 text-secondary" /> Items to Pack (
                {selectedOrder.items.length})
              </h3>
              <ul className="divide-y divide-base-300 text-xs">
                {selectedOrder.items.map((item, idx) => (
                  <li key={`${item.product}-${idx}`} className="py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-neutral truncate">
                        {item.name}
                        {item.weightLabel ? (
                          <span className="ml-1.5 badge badge-xs bg-base-200 border-base-300">
                            {item.weightLabel}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-neutral/65">
                        {item.qty} × {formatINR(item.price)}
                      </p>
                    </div>
                    <span className="font-semibold text-neutral shrink-0">
                      {formatINR(item.qty * item.price)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-base-300 pt-2.5 text-xs space-y-1">
                <div className="flex justify-between text-neutral/75">
                  <span>Subtotal</span>
                  <span>{formatINR(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral/75">
                  <span>Shipping</span>
                  <span>{formatINR(selectedOrder.shipping)}</span>
                </div>
                {selectedOrder.discount > 0 ? (
                  <div className="flex justify-between text-accent font-medium">
                    <span>
                      Discount {selectedOrder.coupon ? `(${selectedOrder.coupon})` : ""}
                    </span>
                    <span>-{formatINR(selectedOrder.discount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between font-bold text-sm text-neutral pt-1">
                  <span>Total</span>
                  <span>{formatINR(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label-text text-xs font-medium block">Order Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                className="select select-bordered w-full bg-base-100 mt-1 capitalize"
              >
                {orderStatusValues.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text text-xs font-medium block">Courier Carrier</label>
              <input
                type="text"
                placeholder="Delhivery / BlueDart"
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium block">Tracking ID</label>
              <input
                type="text"
                placeholder="AWB123456"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1 font-mono text-xs"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium block">Tracking URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={handleUpdateOrder}
              className="btn btn-primary btn-sm rounded-xl gap-1.5"
            >
              <Save className="w-4 h-4" />
              {saving ? "Updating..." : "Save & Notify Customer"}
            </button>
            {selectedOrder.payment?.status === "paid" ? (
              <button
                type="button"
                disabled={refunding}
                onClick={() => handleRefund(selectedOrder)}
                className="btn btn-error btn-outline btn-sm rounded-xl gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                {refunding ? "Refunding..." : "Issue Razorpay Refund"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : filteredOrders.length === 0 ? (
        <div className="bg-base-200 border border-base-300 rounded-2xl p-10 text-center space-y-2">
          <p className="font-heading text-xl text-neutral">No orders match your filter</p>
          <p className="text-xs text-neutral/70">
            Orders placed by customers will appear here with full packing &amp; tracking details.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-2xl">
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
              {filteredOrders.map((order) => (
                <tr key={order._id} className="hover:bg-base-100/60">
                  <td>
                    <p className="font-semibold font-mono text-xs text-neutral">
                      {order.orderNumber}
                    </p>
                    <p className="text-[11px] text-neutral/60">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </td>
                  <td>
                    <p className="font-medium text-neutral">{order.customer.name}</p>
                    <p className="text-xs text-neutral/70">
                      {order.customer.phone} · {order.shippingAddress.city},{" "}
                      {order.shippingAddress.pincode}
                    </p>
                  </td>
                  <td className="text-xs whitespace-nowrap">{order.items.length} item(s)</td>
                  <td className="font-semibold whitespace-nowrap">{formatINR(order.total)}</td>
                  <td>
                    <span
                      className={`badge badge-sm uppercase border-none ${paymentBadgeClass(
                        order.payment.status
                      )}`}
                    >
                      {order.payment.status}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-sm bg-primary/25 text-neutral border-none capitalize">
                      {order.status}
                    </span>
                  </td>
                  <td className="text-right whitespace-nowrap space-x-1">
                    <button
                      type="button"
                      onClick={() => handlePrintSlip(order)}
                      title="Print Packing Slip & GST Invoice"
                      aria-label={`Print slip for ${order.orderNumber}`}
                      className="btn btn-xs btn-ghost"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditor(order)}
                      className="btn btn-xs btn-primary rounded-lg"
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
      </div>
      {printingOrder ? (
        <OrderPackingSlip order={printingOrder} settings={settingsRes?.data} />
      ) : null}
    </>
  );
}
