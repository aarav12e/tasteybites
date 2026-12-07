import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AuditLog } from "../../models/AuditLog.js";
import { BlogPost } from "../../models/BlogPost.js";
import { ContactMsg } from "../../models/ContactMsg.js";
import { Order } from "../../models/Order.js";
import { Product } from "../../models/Product.js";
import { Subscriber } from "../../models/Subscriber.js";
import { Testimonial } from "../../models/Testimonial.js";
import { User } from "../../models/User.js";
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

export async function loginAdmin({ adminId, password, ip }) {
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

  if (!idMatches || !passwordMatches) {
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

  return { token, adminId: env.ADMIN_ID };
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

export async function getCustomerCrmOverview() {
  const paidStatuses = ["paid", "packed", "shipped", "delivered"];

  const [users, customerOrdersAgg, topCitiesRaw] = await Promise.all([
    User.find().select("name email avatar phone addresses createdAt").lean(),
    Order.aggregate([
      { $sort: { createdAt: 1 } },
      {
        $group: {
          _id: { $toLower: "$customer.email" },
          name: { $last: "$customer.name" },
          phone: { $last: "$customer.phone" },
          city: { $last: "$shippingAddress.city" },
          state: { $last: "$shippingAddress.state" },
          pincode: { $last: "$shippingAddress.pincode" },
          totalOrders: { $sum: 1 },
          paidOrders: {
            $sum: { $cond: [{ $in: ["$status", paidStatuses] }, 1, 0] },
          },
          lifetimeSpend: {
            $sum: { $cond: [{ $in: ["$status", paidStatuses] }, "$total", 0] },
          },
          firstOrderAt: { $min: "$createdAt" },
          lastOrderAt: { $max: "$createdAt" },
        },
      },
    ]),
    Order.aggregate([
      { $match: { "shippingAddress.city": { $exists: true, $ne: "" } } },
      {
        $group: {
          _id: {
            city: "$shippingAddress.city",
            state: "$shippingAddress.state",
          },
          orders: { $sum: 1 },
          revenue: {
            $sum: { $cond: [{ $in: ["$status", paidStatuses] }, "$total", 0] },
          },
          customers: { $addToSet: { $toLower: "$customer.email" } },
          pincodes: { $addToSet: "$shippingAddress.pincode" },
        },
      },
      { $sort: { revenue: -1, orders: -1 } },
      { $limit: 12 },
    ]),
  ]);

  const customerMap = new Map();

  for (const row of customerOrdersAgg) {
    if (!row._id) continue;
    customerMap.set(row._id, {
      email: row._id,
      name: row.name || row._id.split("@")[0],
      phone: row.phone || "",
      city: row.city || "",
      state: row.state || "",
      pincode: row.pincode || "",
      avatar: "",
      isRegistered: false,
      totalOrders: row.totalOrders || 0,
      paidOrders: row.paidOrders || 0,
      lifetimeSpend: row.lifetimeSpend || 0,
      firstOrderAt: row.firstOrderAt || null,
      lastOrderAt: row.lastOrderAt || null,
    });
  }

  for (const u of users) {
    const email = (u.email || "").toLowerCase();
    if (!email) continue;
    const defaultAddr = u.addresses?.find((a) => a.isDefault) || u.addresses?.[0];
    const existing = customerMap.get(email);
    if (existing) {
      existing.isRegistered = true;
      existing.avatar = u.avatar || "";
      if (!existing.phone && u.phone) existing.phone = u.phone;
      if (!existing.city && defaultAddr?.city) existing.city = defaultAddr.city;
      if (!existing.state && defaultAddr?.state) existing.state = defaultAddr.state;
      if (!existing.pincode && defaultAddr?.pincode) existing.pincode = defaultAddr.pincode;
    } else {
      customerMap.set(email, {
        email,
        name: u.name || email.split("@")[0],
        phone: u.phone || "",
        city: defaultAddr?.city || "",
        state: defaultAddr?.state || "",
        pincode: defaultAddr?.pincode || "",
        avatar: u.avatar || "",
        isRegistered: true,
        totalOrders: 0,
        paidOrders: 0,
        lifetimeSpend: 0,
        firstOrderAt: null,
        lastOrderAt: u.createdAt || null,
      });
    }
  }

  const customers = Array.from(customerMap.values()).sort(
    (a, b) => b.lifetimeSpend - a.lifetimeSpend || b.totalOrders - a.totalOrders
  );

  const buyers = customers.filter((c) => c.paidOrders > 0);
  const repeatBuyersCount = customers.filter((c) => c.paidOrders >= 2).length;
  const totalRevenue = buyers.reduce((sum, c) => sum + c.lifetimeSpend, 0);

  return {
    summary: {
      totalCustomers: customers.length,
      registeredUsers: users.length,
      repeatBuyers: repeatBuyersCount,
      averageLifetimeSpend: buyers.length > 0 ? Math.round(totalRevenue / buyers.length) : 0,
    },
    customers: customers.slice(0, 200),
    topCities: topCitiesRaw.map((c) => ({
      city: c._id.city,
      state: c._id.state || "",
      orders: c.orders,
      revenue: c.revenue,
      customerCount: c.customers?.length || 0,
      pincodes: (c.pincodes || []).filter(Boolean).slice(0, 5),
    })),
  };
}
