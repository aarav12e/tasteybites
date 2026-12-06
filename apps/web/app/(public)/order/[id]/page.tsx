"use client";

import { formatINR, type OrderDTO } from "@tasteiy/shared";
import { CheckCircle2, ExternalLink, Package, Printer, Truck } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

const STATUS_STEPS = ["pending", "paid", "packed", "shipped", "delivered"];

export default function OrderStatusPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const initialContact = searchParams.get("contact") || "";

  const [contact, setContact] = useState(initialContact);
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [loading, setLoading] = useState(Boolean(initialContact));
  const [error, setError] = useState<string | null>(null);

  const loadOrder = async (contactValue: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<OrderDTO>(
        `/orders/track/${encodeURIComponent(params.id)}?contact=${encodeURIComponent(contactValue)}`
      );
      setOrder(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load order");
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialContact) {
      loadOrder(initialContact);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, initialContact]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-64 w-full rounded-box" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 space-y-4">
        <h1 className="text-3xl font-heading font-bold text-neutral">
          Verify Order {params.id}
        </h1>
        {error ? <div className="alert alert-error text-white text-sm">{error}</div> : null}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOrder(contact);
          }}
          className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4"
        >
          <label className="label-text text-xs font-medium">
            Enter Email or Phone Number used at checkout
          </label>
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@example.com or 9876543210"
            className="input input-bordered w-full bg-base-100"
          />
          <button type="submit" className="btn btn-primary w-full">
            View Order Details
          </button>
        </form>
      </div>
    );
  }

  const activeStepIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-base-300 pb-5">
        <div>
          <p className="text-xs uppercase tracking-wider text-secondary font-semibold">
            Order Summary
          </p>
          <h1 className="text-3xl font-heading font-bold text-neutral">{order.orderNumber}</h1>
          <p className="text-xs text-neutral/70">
            Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="flex gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-sm btn-outline border-neutral text-neutral gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <Link href="/shop" className="btn btn-sm btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>

      {/* Status Timeline */}
      {order.status === "cancelled" || order.status === "refunded" ? (
        <div className="alert bg-base-200 border border-error text-neutral">
          <span className="font-semibold uppercase">Order Status: {order.status}</span>
        </div>
      ) : (
        <ul className="steps steps-vertical sm:steps-horizontal w-full bg-base-200 border border-base-300 rounded-box p-6">
          {STATUS_STEPS.map((step, idx) => (
            <li
              key={step}
              className={`step capitalize text-xs font-medium ${
                idx <= activeStepIdx ? "step-primary" : ""
              }`}
            >
              {step}
            </li>
          ))}
        </ul>
      )}

      {order.tracking?.trackingId ? (
        <div className="bg-base-200 border border-accent/40 rounded-box p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Truck className="w-6 h-6 text-accent" />
            <div>
              <p className="font-semibold text-neutral text-sm">
                Shipped via {order.tracking.carrier || "Courier"}
              </p>
              <p className="text-xs text-neutral/75">
                Tracking ID: <strong>{order.tracking.trackingId}</strong>
              </p>
            </div>
          </div>
          {order.tracking.url ? (
            <a
              href={order.tracking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-accent gap-1.5"
            >
              Track Parcel <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-base-200 border border-base-300 rounded-box p-5 space-y-2 text-sm">
          <h2 className="font-heading text-lg font-bold text-neutral flex items-center gap-2">
            <Package className="w-4 h-4 text-secondary" /> Delivery Address
          </h2>
          <p className="font-medium">{order.customer.name}</p>
          <p>{order.shippingAddress.line1}</p>
          {order.shippingAddress.line2 ? <p>{order.shippingAddress.line2}</p> : null}
          <p>
            {order.shippingAddress.city}, {order.shippingAddress.state} —{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="text-xs text-neutral/75">Phone: {order.customer.phone}</p>
        </div>

        <div className="bg-base-200 border border-base-300 rounded-box p-5 space-y-2 text-sm">
          <h2 className="font-heading text-lg font-bold text-neutral flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-accent" /> Payment Details
          </h2>
          <p>
            Status: <strong className="uppercase">{order.payment.status}</strong>
          </p>
          {order.payment.razorpayPaymentId ? (
            <p className="text-xs text-neutral/75">
              Payment ID: {order.payment.razorpayPaymentId}
            </p>
          ) : null}
          <div className="border-t border-base-300 pt-2 mt-2 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? "FREE" : formatINR(order.shipping)}</span>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between text-accent">
                <span>Discount</span>
                <span>-{formatINR(order.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between font-bold text-base pt-1 border-t border-base-300">
              <span>Total</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-base-200 border border-base-300 rounded-box p-5">
        <h2 className="font-heading text-lg font-bold text-neutral mb-3">Items Ordered</h2>
        <ul className="divide-y divide-base-300 text-sm">
          {order.items.map((item, idx) => (
            <li key={idx} className="py-2.5 flex justify-between">
              <span>
                {item.name}
                {item.weightLabel ? ` (${item.weightLabel})` : ""} × {item.qty}
              </span>
              <span className="font-semibold">{formatINR(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
