import { calculateCouponDiscount } from "@tasteiy/shared";
import { Coupon } from "../../models/Coupon.js";
import { AppError } from "../../utils/apiResponse.js";
import { recordAuditLog } from "../audit/service.js";

export async function validateCoupon(code, subtotal) {
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true }).lean();
  if (!coupon) {
    throw new AppError("Invalid or inactive coupon code", 404, "INVALID_COUPON");
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    throw new AppError("This coupon has expired", 400, "COUPON_EXPIRED");
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError("Coupon usage limit reached", 400, "COUPON_EXHAUSTED");
  }
  if (subtotal < coupon.minOrder) {
    throw new AppError(
      `Minimum order amount of ₹${coupon.minOrder} required for this coupon`,
      400,
      "MIN_ORDER_NOT_MET"
    );
  }
  const discount = calculateCouponDiscount(subtotal, coupon);
  return {
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    discount,
  };
}

export async function listAdminCoupons() {
  return Coupon.find().sort({ createdAt: -1 }).lean();
}

export async function createCoupon(input, ip) {
  const coupon = await Coupon.create(input);
  await recordAuditLog({
    action: "CREATE",
    entity: "Coupon",
    entityId: coupon._id,
    details: { code: coupon.code },
    ip,
  });
  return coupon.toObject();
}

export async function updateCoupon(id, input, ip) {
  const updated = await Coupon.findByIdAndUpdate(id, { $set: input }, { new: true }).lean();
  if (!updated) {
    throw new AppError("Coupon not found", 404, "NOT_FOUND");
  }
  await recordAuditLog({
    action: "UPDATE",
    entity: "Coupon",
    entityId: id,
    details: { code: updated.code },
    ip,
  });
  return updated;
}

export async function deleteCoupon(id, ip) {
  const existing = await Coupon.findByIdAndDelete(id).lean();
  if (!existing) {
    throw new AppError("Coupon not found", 404, "NOT_FOUND");
  }
  await recordAuditLog({
    action: "DELETE",
    entity: "Coupon",
    entityId: id,
    details: { code: existing.code },
    ip,
  });
  return { deleted: true };
}
