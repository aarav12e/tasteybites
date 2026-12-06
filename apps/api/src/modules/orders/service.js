import crypto from "node:crypto";
import { getRazorpayClient, isRazorpayConfigured } from "../../config/razorpay.js";
import { Coupon } from "../../models/Coupon.js";
import { Order } from "../../models/Order.js";
import { Product } from "../../models/Product.js";
import { AppError } from "../../utils/apiResponse.js";
import { sendOrderStatusEmail } from "../../utils/email.js";
import { recordAuditLog } from "../audit/service.js";
import { validateCoupon } from "../coupons/service.js";
import { checkPincodeServiceability, getStoreSettings } from "../settings/service.js";

function generateOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}`;
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `TST-${ymd}-${rand}`;
}

export async function createOrder(input) {
  const pincodeResult = await checkPincodeServiceability(input.shippingAddress.pincode);
  if (!pincodeResult.serviceable) {
    throw new AppError(pincodeResult.message, 400, "PINCODE_NOT_SERVICEABLE");
  }

  const productIds = [...new Set(input.items.map((item) => item.productId))];
  const products = await Product.find({ _id: { $in: productIds }, isPublished: true }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  let subtotal = 0;
  const resolvedItems = [];

  for (const item of input.items) {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new AppError("One or more products are unavailable", 404, "PRODUCT_UNAVAILABLE");
    }

    let unitPrice = product.price;
    let availableStock = product.stock;
    let weightLabel = item.weightLabel || "";

    if (item.weightLabel && product.weightOptions?.length) {
      const option = product.weightOptions.find((w) => w.label === item.weightLabel);
      if (!option) {
        throw new AppError(
          `Invalid weight option "${item.weightLabel}" for ${product.name}`,
          400,
          "INVALID_WEIGHT_OPTION"
        );
      }
      unitPrice = option.price;
      availableStock = option.stock;
      weightLabel = option.label;
    }

    if (availableStock < item.qty) {
      throw new AppError(
        `Insufficient stock for ${product.name}${weightLabel ? ` (${weightLabel})` : ""}`,
        400,
        "OUT_OF_STOCK"
      );
    }

    subtotal += unitPrice * item.qty;
    resolvedItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || "",
      price: unitPrice,
      qty: item.qty,
      weightLabel,
    });
  }

  const settings = await getStoreSettings();
  const shipping = subtotal >= settings.freeShippingAbove ? 0 : settings.shippingFee;

  let discount = 0;
  let appliedCoupon = null;
  if (input.couponCode) {
    const couponInfo = await validateCoupon(input.couponCode, subtotal);
    discount = couponInfo.discount;
    appliedCoupon = couponInfo.code;
  }

  const total = Math.max(1, subtotal + shipping - discount);
  const amountInPaise = Math.round(total * 100);

  if (!isRazorpayConfigured()) {
    throw new AppError(
      "Payment gateway is not configured yet. Please add Razorpay API keys.",
      503,
      "PAYMENT_NOT_CONFIGURED"
    );
  }

  const orderNumber = generateOrderNumber();
  const razorpay = getRazorpayClient();
  const rpOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: orderNumber,
    notes: {
      orderNumber,
      customerEmail: input.customer.email,
    },
  });

  const order = await Order.create({
    orderNumber,
    customer: input.customer,
    shippingAddress: input.shippingAddress,
    items: resolvedItems,
    subtotal,
    shipping,
    discount,
    total,
    coupon: appliedCoupon,
    payment: {
      razorpayOrderId: rpOrder.id,
      status: "pending",
    },
    status: "pending",
    notes: input.notes || "",
  });

  return {
    order: order.toObject(),
    razorpayOrderId: rpOrder.id,
    amountInPaise,
    currency: "INR",
  };
}

export async function trackOrder(orderNumber, contact) {
  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() }).lean();
  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const normalizedContact = contact.trim().toLowerCase();
  const normalizedPhone = normalizedContact.replace(/\D/g, "").slice(-10);
  const orderPhone = order.customer.phone.replace(/\D/g, "").slice(-10);
  const emailMatches = order.customer.email.toLowerCase() === normalizedContact;
  const phoneMatches = normalizedPhone.length === 10 && orderPhone === normalizedPhone;

  if (!emailMatches && !phoneMatches) {
    throw new AppError("Verification details do not match this order", 403, "FORBIDDEN");
  }

  return order;
}

export async function listAdminOrders({ page = 1, limit = 20, status, search }) {
  const safeLimit = Math.min(limit, 50);
  const skip = (page - 1) * safeLimit;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [
      { orderNumber: regex },
      { "customer.name": regex },
      { "customer.email": regex },
      { "customer.phone": regex },
    ];
  }

  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Order.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export async function getAdminOrderById(id) {
  const order = await Order.findById(id).lean();
  if (!order) {
    throw new AppError("Order not found", 404, "NOT_FOUND");
  }
  return order;
}

export async function updateAdminOrder(id, input, ip) {
  const order = await Order.findById(id);
  if (!order) {
    throw new AppError("Order not found", 404, "NOT_FOUND");
  }

  const prevStatus = order.status;
  if (input.status) order.status = input.status;
  if (input.tracking) {
    order.tracking = {
      carrier: input.tracking.carrier ?? order.tracking?.carrier ?? "",
      trackingId: input.tracking.trackingId ?? order.tracking?.trackingId ?? "",
      url: input.tracking.url ?? order.tracking?.url ?? "",
    };
  }
  if (input.notes !== undefined) order.notes = input.notes;

  await order.save();
  await recordAuditLog({
    action: "UPDATE",
    entity: "Order",
    entityId: order._id,
    details: { orderNumber: order.orderNumber, status: order.status },
    ip,
  });

  if (input.status && input.status !== prevStatus) {
    await sendOrderStatusEmail(order);
  }

  return order.toObject();
}

export async function refundAdminOrder(id, { amount, reason }, ip) {
  const order = await Order.findById(id);
  if (!order) {
    throw new AppError("Order not found", 404, "NOT_FOUND");
  }
  if (!order.payment?.razorpayPaymentId || order.payment.status !== "paid") {
    throw new AppError("Only paid Razorpay orders can be refunded", 400, "INVALID_REFUND_STATE");
  }
  if (!isRazorpayConfigured()) {
    throw new AppError("Razorpay credentials not configured", 503, "PAYMENT_NOT_CONFIGURED");
  }

  const refundRupees = amount ? Math.min(amount, order.total) : order.total;
  const razorpay = getRazorpayClient();
  const refund = await razorpay.payments.refund(order.payment.razorpayPaymentId, {
    amount: Math.round(refundRupees * 100),
    notes: { reason, orderNumber: order.orderNumber },
  });

  order.payment.status = "refunded";
  order.payment.refundId = refund.id;
  order.status = "refunded";
  await order.save();

  await recordAuditLog({
    action: "REFUND",
    entity: "Order",
    entityId: order._id,
    details: { orderNumber: order.orderNumber, refundId: refund.id, amount: refundRupees, reason },
    ip,
  });

  await sendOrderStatusEmail(order);
  return order.toObject();
}

export async function deductOrderStockAndCoupon(order) {
  if (order.stockDeducted) return;
  for (const item of order.items) {
    if (item.weightLabel) {
      await Product.updateOne(
        { _id: item.product, "weightOptions.label": item.weightLabel },
        {
          $inc: {
            "weightOptions.$.stock": -item.qty,
            stock: -item.qty,
          },
        }
      );
    } else {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.qty } });
    }
  }
  if (order.coupon) {
    await Coupon.updateOne({ code: order.coupon }, { $inc: { usedCount: 1 } });
  }
  order.stockDeducted = true;
}

export async function expireAbandonedPendingOrders() {
  const cutoff = new Date(Date.now() - 30 * 60 * 1000);
  const res = await Order.updateMany(
    { status: "pending", "payment.status": "pending", createdAt: { $lt: cutoff } },
    { $set: { status: "cancelled", "payment.status": "failed" } }
  );
  return res.modifiedCount || 0;
}
