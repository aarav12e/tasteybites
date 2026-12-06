import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authenticator } from "otplib";
import { env } from "../../config/env.js";
import { AuditLog } from "../../models/AuditLog.js";
import { BlogPost } from "../../models/BlogPost.js";
import { ContactMsg } from "../../models/ContactMsg.js";
import { Order } from "../../models/Order.js";
import { Product } from "../../models/Product.js";
import { Subscriber } from "../../models/Subscriber.js";
import { Testimonial } from "../../models/Testimonial.js";
import { AppError } from "../../utils/apiResponse.js";
import { recordAuditLog } from "../audit/service.js";

const loginFailureTracker = new Map();

function getTrackerEntry(key) {
  const now = Date.now();
  const existing = loginFailureTracker.get(key);
  if (!existing || now > existing.resetAt) {
    const fresh = { count: 0, lockedUntil: 0, resetAt: now + 15 * 60 * 1000 };
    loginFailureTracker.set(key, fresh);
    return fresh;
  }
  return existing;
}

export async function loginAdmin({ adminId, password, totpCode, ip }) {
  const tracker = getTrackerEntry(ip || "global");
  const now = Date.now();

  if (tracker.lockedUntil > now) {
    throw new AppError(
      "Too many failed attempts. Account temporarily locked.",
      429,
      "ACCOUNT_LOCKED"
    );
  }

  // Progressive delay after repeated failures
  if (tracker.count > 0) {
    const delayMs = Math.min(tracker.count * 500, 3000);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  const idMatches =
    adminId.length === env.ADMIN_ID.length &&
    crypto.timingSafeEqual(Buffer.from(adminId), Buffer.from(env.ADMIN_ID));

  const passwordMatches = idMatches
    ? await bcrypt.compare(password, env.ADMIN_PASSWORD_HASH)
    : false;

  let totpMatches = true;
  if (env.ADMIN_TOTP_SECRET) {
    totpMatches = Boolean(
      totpCode && authenticator.check(totpCode, env.ADMIN_TOTP_SECRET)
    );
  }

  if (!idMatches || !passwordMatches || !totpMatches) {
    tracker.count += 1;
    if (tracker.count >= 5) {
      tracker.lockedUntil = now + 15 * 60 * 1000;
    }
    await recordAuditLog({
      action: "LOGIN_FAILED",
      entity: "Admin",
      entityId: adminId,
      ip,
    });
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  loginFailureTracker.delete(ip || "global");

  const token = jwt.sign(
    { sub: env.ADMIN_ID, role: "admin" },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  await recordAuditLog({
    action: "LOGIN_SUCCESS",
    entity: "Admin",
    entityId: env.ADMIN_ID,
    ip,
  });

  return { token, adminId: env.ADMIN_ID, totpEnabled: Boolean(env.ADMIN_TOTP_SECRET) };
}

export async function getDashboardStats() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalProducts,
    publishedProducts,
    lowStockProducts,
    totalBlogs,
    pendingTestimonials,
    unreadContacts,
    subscriberCount,
    ordersByStatusRaw,
    revenueAgg,
    dailyRevenueRaw,
    topProductsRaw,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isPublished: true }),
    Product.find({ stock: { $lte: 5 } })
      .select("name slug stock price")
      .sort({ stock: 1 })
      .limit(10)
      .lean(),
    BlogPost.countDocuments(),
    Testimonial.countDocuments({ status: "pending" }),
    ContactMsg.countDocuments({ isRead: false }),
    Subscriber.countDocuments(),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $in: ["paid", "packed", "shipped", "delivered"] } } },
      { $group: { _id: null, totalRevenue: { $sum: "$total" }, paidOrders: { $sum: 1 } } },
    ]),
    Order.aggregate([
      {
        $match: {
          status: { $in: ["paid", "packed", "shipped", "delivered"] },
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { status: { $in: ["paid", "packed", "shipped", "delivered"] } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.name",
          unitsSold: { $sum: "$items.qty" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.qty"] } },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  const ordersByStatus = {};
  for (const row of ordersByStatusRaw) {
    ordersByStatus[row._id] = row.count;
  }

  return {
    totalProducts,
    publishedProducts,
    lowStockProducts,
    totalBlogs,
    pendingTestimonials,
    unreadContacts,
    subscriberCount,
    totalRevenue: revenueAgg[0]?.totalRevenue || 0,
    paidOrders: revenueAgg[0]?.paidOrders || 0,
    ordersByStatus,
    dailyRevenue: dailyRevenueRaw.map((d) => ({
      date: d._id,
      revenue: d.revenue,
      orders: d.orders,
    })),
    topProducts: topProductsRaw.map((p) => ({
      name: p._id,
      unitsSold: p.unitsSold,
      revenue: p.revenue,
    })),
    recentOrders,
  };
}

export async function getAuditLogs(page = 1, limit = 25) {
  const safeLimit = Math.min(limit, 50);
  const skip = (page - 1) * safeLimit;
  const [items, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    AuditLog.countDocuments(),
  ]);
  return {
    items,
    meta: { page, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) },
  };
}
