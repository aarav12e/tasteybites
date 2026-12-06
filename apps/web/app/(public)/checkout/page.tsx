"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  customerInfoSchema,
  formatINR,
  shippingAddressSchema,
  type OrderDTO,
  type StoreSettingsDTO,
} from "@tasteiy/shared";
import { Lock, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useSWR from "swr";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { useCartStore } from "@/lib/cart-store";
import { publicEnv } from "@/lib/env";
import { notify } from "@/lib/notify";
import { loadRazorpayScript } from "@/lib/razorpay";

const checkoutFormSchema = z.object({
  customer: customerInfoSchema,
  shippingAddress: shippingAddressSchema,
  notes: z.string().trim().max(500).optional().default(""),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, couponCode, discount, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [pincodeStatus, setPincodeStatus] = useState<{
    checked: boolean;
    serviceable: boolean;
    message: string;
  } | null>(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  const { data: settingsRes } = useSWR("/settings", () =>
    apiFetch<StoreSettingsDTO>("/settings")
  );
  const settings = settingsRes?.data;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customer: { name: "", email: "", phone: "" },
      shippingAddress: { line1: "", line2: "", city: "", state: "", pincode: "", country: "India" },
      notes: "",
    },
  });

  const pincodeValue = watch("shippingAddress.pincode");

  useEffect(() => {
    setMounted(true);
  }, []);

  const checkPincode = async () => {
    if (!/^[1-9][0-9]{5}$/.test(pincodeValue || "")) {
      notify.error("Enter a valid 6-digit Indian pincode first");
      return;
    }
    try {
      const res = await apiFetch<{ serviceable: boolean; message: string }>("/pincode-check", {
        method: "POST",
        body: JSON.stringify({ pincode: pincodeValue }),
      });
      setPincodeStatus({
        checked: true,
        serviceable: res.data.serviceable,
        message: res.data.message,
      });
      if (res.data.serviceable) {
        notify.success(res.data.message);
      } else {
        notify.error(res.data.message);
      }
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Could not check pincode");
    }
  };

  if (!mounted) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        <div className="skeleton h-10 w-56" />
        <div className="skeleton h-96 w-full rounded-box" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-heading font-bold text-neutral">Your Cart is Empty</h1>
        <p className="text-neutral/80">Add traditional snacks before checking out.</p>
        <Link href="/shop" className="btn btn-primary">
          Browse Shop
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const freeAbove = settings?.freeShippingAbove ?? 799;
  const baseShipping = settings?.shippingFee ?? 60;
  const shipping = subtotal >= freeAbove ? 0 : baseShipping;
  const total = Math.max(1, subtotal + shipping - discount);

  const onSubmit = async (values: CheckoutFormValues) => {
    setProcessingPayment(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        notify.error("Could not load Razorpay Checkout. Check your internet connection.");
        setProcessingPayment(false);
        return;
      }

      const orderRes = await apiFetch<{
        order: OrderDTO;
        razorpayOrderId: string;
        amountInPaise: number;
      }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          customer: values.customer,
          shippingAddress: values.shippingAddress,
          items: items.map((i) => ({
            productId: i.productId,
            qty: i.qty,
            weightLabel: i.weightLabel || undefined,
          })),
          couponCode: couponCode || undefined,
          notes: values.notes,
        }),
      });

      const { order, razorpayOrderId, amountInPaise } = orderRes.data;
      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
        }
      ).Razorpay;

      const rzp = new RazorpayCtor({
        key: publicEnv.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amountInPaise,
        currency: "INR",
        name: publicEnv.NEXT_PUBLIC_SITE_NAME,
        description: `Order ${order.orderNumber}`,
        order_id: razorpayOrderId,
        prefill: {
          name: values.customer.name,
          email: values.customer.email,
          contact: values.customer.phone,
        },
        theme: { color: "#E9A21B" },
        handler: async (rpResponse: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await apiFetch<OrderDTO>("/payments/verify", {
              method: "POST",
              body: JSON.stringify({
                orderId: order._id,
                ...rpResponse,
              }),
            });
            clearCart();
            notify.success("Payment verified! Your snacks are being packed.");
            router.push(
              `/order/${order.orderNumber}?contact=${encodeURIComponent(values.customer.email)}`
            );
          } catch (err) {
            notify.error(
              err instanceof Error
                ? err.message
                : "Payment verification pending. Check your email or order status."
            );
            setProcessingPayment(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPayment(false);
            notify.info("Payment cancelled. You can try again anytime.");
          },
        },
      });

      rzp.open();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to initialize checkout");
      setProcessingPayment(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <header className="space-y-1">
        <p className="font-accent text-2xl text-secondary">Guest Checkout — Fast &amp; Secure</p>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-neutral">
          Delivery &amp; Payment
        </h1>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold text-neutral">1. Contact Details</h2>
            <div>
              <label className="label-text text-xs font-medium">Full Name *</label>
              <input
                type="text"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("customer.name")}
              />
              {errors.customer?.name ? (
                <p className="text-xs text-error mt-1">{errors.customer.name.message}</p>
              ) : null}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text text-xs font-medium">Email *</label>
                <input
                  type="email"
                  className="input input-bordered w-full bg-base-100 mt-1"
                  {...register("customer.email")}
                />
                {errors.customer?.email ? (
                  <p className="text-xs text-error mt-1">{errors.customer.email.message}</p>
                ) : null}
              </div>
              <div>
                <label className="label-text text-xs font-medium">Mobile Number *</label>
                <input
                  type="tel"
                  placeholder="10-digit Indian mobile"
                  className="input input-bordered w-full bg-base-100 mt-1"
                  {...register("customer.phone")}
                />
                {errors.customer?.phone ? (
                  <p className="text-xs text-error mt-1">{errors.customer.phone.message}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold text-neutral">2. Shipping Address</h2>
            <div>
              <label className="label-text text-xs font-medium">Address Line 1 *</label>
              <input
                type="text"
                placeholder="Flat / House No., Street, Locality"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("shippingAddress.line1")}
              />
              {errors.shippingAddress?.line1 ? (
                <p className="text-xs text-error mt-1">{errors.shippingAddress.line1.message}</p>
              ) : null}
            </div>

            <div>
              <label className="label-text text-xs font-medium">Address Line 2 (Optional)</label>
              <input
                type="text"
                placeholder="Landmark / Apartment"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("shippingAddress.line2")}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label-text text-xs font-medium">City *</label>
                <input
                  type="text"
                  className="input input-bordered w-full bg-base-100 mt-1"
                  {...register("shippingAddress.city")}
                />
                {errors.shippingAddress?.city ? (
                  <p className="text-xs text-error mt-1">{errors.shippingAddress.city.message}</p>
                ) : null}
              </div>
              <div>
                <label className="label-text text-xs font-medium">State *</label>
                <input
                  type="text"
                  className="input input-bordered w-full bg-base-100 mt-1"
                  {...register("shippingAddress.state")}
                />
                {errors.shippingAddress?.state ? (
                  <p className="text-xs text-error mt-1">{errors.shippingAddress.state.message}</p>
                ) : null}
              </div>
              <div>
                <label className="label-text text-xs font-medium">Pincode *</label>
                <div className="flex gap-1.5 mt-1">
                  <input
                    type="text"
                    maxLength={6}
                    className="input input-bordered w-full bg-base-100"
                    {...register("shippingAddress.pincode")}
                  />
                  <button
                    type="button"
                    onClick={checkPincode}
                    title="Check delivery availability"
                    className="btn btn-outline border-neutral text-neutral px-3"
                  >
                    <MapPin className="w-4 h-4" />
                  </button>
                </div>
                {errors.shippingAddress?.pincode ? (
                  <p className="text-xs text-error mt-1">
                    {errors.shippingAddress.pincode.message}
                  </p>
                ) : null}
              </div>
            </div>

            {pincodeStatus ? (
              <p
                className={`text-xs font-medium ${
                  pincodeStatus.serviceable ? "text-accent" : "text-error"
                }`}
              >
                {pincodeStatus.message}
              </p>
            ) : null}

            <div>
              <label className="label-text text-xs font-medium">Delivery Note (Optional)</label>
              <textarea
                rows={2}
                placeholder="Gift message or delivery instructions..."
                className="textarea textarea-bordered w-full bg-base-100 mt-1"
                {...register("notes")}
              />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-5 sticky top-24">
            <h2 className="font-heading text-xl font-bold text-neutral">Order Summary</h2>

            <ul className="space-y-3 divide-y divide-base-300 text-sm">
              {items.map((i) => (
                <li
                  key={`${i.productId}-${i.weightLabel}`}
                  className="pt-2 first:pt-0 flex justify-between gap-2"
                >
                  <div>
                    <p className="font-medium text-neutral">{i.name}</p>
                    <p className="text-xs text-neutral/70">
                      {i.weightLabel ? `${i.weightLabel} × ` : "Qty: "}
                      {i.qty}
                    </p>
                  </div>
                  <span className="font-semibold">{formatINR(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-base-300 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-accent font-medium">
                  <span>Discount ({couponCode})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-bold text-lg text-neutral border-t border-base-300 pt-3">
                <span>Payable Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || processingPayment}
              className="btn btn-primary btn-lg w-full gap-2"
            >
              <Lock className="w-4 h-4" />
              {processingPayment ? "Opening Razorpay..." : `Pay ${formatINR(total)} Securely`}
            </button>

            <p className="text-xs text-neutral/70 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-accent" />
              Final total is verified server-side • UPI, Cards, NetBanking
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
