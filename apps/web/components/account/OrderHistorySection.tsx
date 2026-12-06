"use client";

import { formatINR, type OrderDTO } from "@tasteiy/shared";
import { Package } from "lucide-react";
import Link from "next/link";

export function OrderHistorySection({
  userEmail,
  orders,
  loadingOrders,
}: {
  userEmail: string;
  orders: OrderDTO[];
  loadingOrders: boolean;
}) {
  return (
    <section id="orders" className="bg-base-200/80 border border-base-300 rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-secondary" />
          <h2 className="font-heading text-xl font-bold text-neutral">My Orders</h2>
        </div>
        <Link href="/order" className="text-xs font-semibold text-secondary hover:underline">
          Track by Order ID →
        </Link>
      </div>

      {loadingOrders ? (
        <div className="skeleton h-24 w-full rounded-2xl" />
      ) : orders.length === 0 ? (
        <div className="bg-base-100 border border-base-300 rounded-2xl p-8 text-center space-y-2">
          <p className="font-medium text-neutral">No orders placed with {userEmail} yet</p>
          <Link href="/shop" className="btn btn-primary btn-sm rounded-full mt-2">
            Order Fresh Snacks
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-base-100 border border-base-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading font-bold text-neutral">#{order.orderNumber}</span>
                  <span className="badge badge-sm bg-base-200 border-base-300 capitalize">
                    {order.status}
                  </span>
                  <span className="text-xs text-neutral/60">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="text-xs text-neutral/75">
                  {order.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                </p>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <span className="font-bold text-neutral">{formatINR(order.total)}</span>
                <Link
                  href={`/order/${order.orderNumber}?contact=${encodeURIComponent(userEmail)}`}
                  className="btn btn-outline btn-xs border-neutral text-neutral rounded-full px-3"
                >
                  View Status
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
