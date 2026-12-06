import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "../../config/razorpay.js";
import { logger } from "../../config/logger.js";
import { Order } from "../../models/Order.js";
import { AppError } from "../../utils/apiResponse.js";
import { sendOrderConfirmationEmail } from "../../utils/email.js";
import { deductOrderStockAndCoupon } from "../orders/service.js";

async function markOrderPaidIdempotent(order, { razorpayPaymentId, signature = "", method = "" }) {
  if (order.payment.status === "paid") {
    return order;
  }

  order.payment.razorpayPaymentId = razorpayPaymentId;
  if (signature) order.payment.signature = signature;
  if (method) order.payment.method = method;
  order.payment.status = "paid";
  if (order.status === "pending" || order.status === "cancelled") {
    order.status = "paid";
  }

  await deductOrderStockAndCoupon(order);
  await order.save();
  await sendOrderConfirmationEmail(order);
  return order;
}

export async function verifyCheckoutPayment({
  orderId,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }
  if (order.payment.razorpayOrderId !== razorpay_order_id) {
    throw new AppError("Razorpay order ID mismatch", 400, "PAYMENT_MISMATCH");
  }

  const valid = verifyRazorpayPaymentSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  if (!valid) {
    order.payment.status = "failed";
    await order.save();
    throw new AppError("Payment signature verification failed", 400, "INVALID_SIGNATURE");
  }

  await markOrderPaidIdempotent(order, {
    razorpayPaymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  return order.toObject();
}

export async function handleRazorpayWebhook(rawBody, signatureHeader) {
  const valid = verifyRazorpayWebhookSignature(rawBody, signatureHeader);
  if (!valid) {
    throw new AppError("Invalid webhook signature", 400, "INVALID_WEBHOOK_SIGNATURE");
  }

  const event = JSON.parse(rawBody.toString("utf8"));
  const eventType = event.event;
  const paymentEntity = event.payload?.payment?.entity;

  if (!paymentEntity?.order_id) {
    return { ignored: true, eventType };
  }

  const order = await Order.findOne({ "payment.razorpayOrderId": paymentEntity.order_id });
  if (!order) {
    logger.warn({ rpOrderId: paymentEntity.order_id }, "Webhook received for unknown order");
    return { ignored: true, eventType };
  }

  if (eventType === "payment.captured" || eventType === "order.paid") {
    await markOrderPaidIdempotent(order, {
      razorpayPaymentId: paymentEntity.id,
      method: paymentEntity.method || "",
    });
  } else if (eventType === "payment.failed" && order.payment.status === "pending") {
    order.payment.status = "failed";
    await order.save();
  } else if (eventType === "refund.processed") {
    order.payment.status = "refunded";
    order.status = "refunded";
    await order.save();
  }

  return { processed: true, eventType, orderNumber: order.orderNumber };
}
