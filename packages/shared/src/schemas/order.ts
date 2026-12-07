import { z } from "zod";
import { gpsLocationSchema, mongoIdSchema } from "./common.js";

export const orderStatusValues = [
  "pending",
  "paid",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export const orderItemInputSchema = z.object({
  productId: mongoIdSchema,
  qty: z.coerce.number().int().min(1).max(50),
  weightLabel: z.string().trim().max(40).optional(),
});

export const shippingAddressSchema = z.object({
  line1: z.string().trim().min(4, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian pincode"),
  country: z.string().trim().min(2).max(60).default("India"),
  gpsLocation: gpsLocationSchema,
});

export const customerInfoSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

export const createOrderSchema = z.object({
  customer: customerInfoSchema,
  shippingAddress: shippingAddressSchema,
  items: z.array(orderItemInputSchema).min(1, "Cart cannot be empty").max(50),
  couponCode: z.string().trim().max(40).optional().nullable(),
  notes: z.string().trim().max(500).optional().default(""),
});

export const verifyPaymentSchema = z.object({
  orderId: mongoIdSchema,
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

export const updateOrderAdminSchema = z.object({
  status: z.enum(orderStatusValues).optional(),
  tracking: z
    .object({
      carrier: z.string().trim().max(80).optional().default(""),
      trackingId: z.string().trim().max(100).optional().default(""),
      url: z.string().trim().url().optional().or(z.literal("")),
    })
    .optional(),
  notes: z.string().trim().max(500).optional(),
});

export const refundOrderSchema = z.object({
  amount: z.coerce.number().min(1).optional(),
  reason: z.string().trim().min(3).max(200).default("Customer requested refund"),
});

export const trackOrderQuerySchema = z.object({
  contact: z.string().trim().min(4, "Email or phone is required to verify order tracking"),
});

export type OrderStatus = (typeof orderStatusValues)[number];
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
export type UpdateOrderAdminInput = z.infer<typeof updateOrderAdminSchema>;
export type RefundOrderInput = z.infer<typeof refundOrderSchema>;
