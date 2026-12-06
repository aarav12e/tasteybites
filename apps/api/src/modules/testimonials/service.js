import { deleteCloudinaryAsset } from "../../config/cloudinary.js";
import { Order } from "../../models/Order.js";
import { Testimonial } from "../../models/Testimonial.js";
import { AppError } from "../../utils/apiResponse.js";
import { triggerNextRevalidate } from "../../utils/revalidate.js";
import { recordAuditLog } from "../audit/service.js";

export async function listPublicTestimonials(query) {
  const page = query.page || 1;
  const limit = Math.min(query.limit || 12, 50);
  const skip = (page - 1) * limit;

  const filter = { status: "approved" };
  if (query.type) filter.type = query.type;
  if (query.featured) filter.isFeatured = true;

  const [items, total, ratingAgg] = await Promise.all([
    Testimonial.find(filter)
      .select("-email")
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Testimonial.countDocuments(filter),
    Testimonial.aggregate([
      { $match: { status: "approved", type: "review" } },
      { $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]),
  ]);

  return {
    items,
    summary: {
      avgRating: Number((ratingAgg[0]?.avgRating || 4.9).toFixed(1)),
      reviewCount: ratingAgg[0]?.count || 0,
    },
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function createTestimonial(input) {
  if (input.website) {
    throw new AppError("Spam detected", 400, "SPAM_DETECTED");
  }

  let verifiedBuyer = false;
  if (input.email) {
    const paidOrder = await Order.exists({
      "customer.email": input.email.toLowerCase(),
      "payment.status": "paid",
    });
    verifiedBuyer = Boolean(paidOrder);
  }

  const doc = await Testimonial.create({
    name: input.name,
    city: input.city,
    email: input.email || "",
    rating: input.rating,
    message: input.message,
    type: input.type || "review",
    photo: input.photo || null,
    status: "pending",
    verifiedBuyer,
  });

  return {
    _id: doc._id,
    status: doc.status,
    verifiedBuyer: doc.verifiedBuyer,
    message: "Thank you! Your submission is pending moderation and will appear once approved.",
  };
}

export async function listAdminTestimonials({ page = 1, limit = 20, status, type }) {
  const safeLimit = Math.min(limit, 50);
  const skip = (page - 1) * safeLimit;
  const filter = {};
  if (status) filter.status = status;
  if (type) filter.type = type;

  const [items, total] = await Promise.all([
    Testimonial.find(filter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Testimonial.countDocuments(filter),
  ]);

  return {
    items,
    meta: { page, limit: safeLimit, total, totalPages: Math.max(1, Math.ceil(total / safeLimit)) },
  };
}

export async function updateAdminTestimonial(id, input, ip) {
  const updated = await Testimonial.findByIdAndUpdate(id, { $set: input }, { new: true }).lean();
  if (!updated) {
    throw new AppError("Testimonial not found", 404, "NOT_FOUND");
  }
  await recordAuditLog({
    action: "UPDATE",
    entity: "Testimonial",
    entityId: id,
    details: input,
    ip,
  });
  await triggerNextRevalidate(["/", "/testimonials"]);
  return updated;
}

export async function deleteAdminTestimonial(id, ip) {
  const existing = await Testimonial.findById(id);
  if (!existing) {
    throw new AppError("Testimonial not found", 404, "NOT_FOUND");
  }
  if (existing.photo?.publicId) {
    await deleteCloudinaryAsset(existing.photo.publicId);
  }
  await existing.deleteOne();
  await recordAuditLog({
    action: "DELETE",
    entity: "Testimonial",
    entityId: id,
    details: { name: existing.name },
    ip,
  });
  await triggerNextRevalidate(["/", "/testimonials"]);
  return { deleted: true };
}
