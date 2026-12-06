import { ContactMsg } from "../../models/ContactMsg.js";
import { Subscriber } from "../../models/Subscriber.js";
import { AppError } from "../../utils/apiResponse.js";
import { recordAuditLog } from "../audit/service.js";

export async function subscribeNewsletter(input) {
  if (input.website) {
    throw new AppError("Spam detected", 400, "SPAM_DETECTED");
  }
  const email = input.email.toLowerCase();
  const existing = await Subscriber.findOne({ email }).lean();
  if (existing) {
    return { subscribed: true, alreadySubscribed: true };
  }
  await Subscriber.create({ email });
  return { subscribed: true, alreadySubscribed: false };
}

export async function submitContactMessage(input) {
  if (input.website) {
    throw new AppError("Spam detected", 400, "SPAM_DETECTED");
  }
  const msg = await ContactMsg.create({
    name: input.name,
    email: input.email,
    phone: input.phone || "",
    subject: input.subject || "General Enquiry",
    message: input.message,
  });
  return { _id: msg._id, received: true };
}

export async function listSubscribers() {
  return Subscriber.find().sort({ createdAt: -1 }).lean();
}

export async function listContacts(page = 1, limit = 25) {
  const safeLimit = Math.min(limit, 50);
  const skip = (page - 1) * safeLimit;
  const [items, total] = await Promise.all([
    ContactMsg.find().sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    ContactMsg.countDocuments(),
  ]);
  return {
    items,
    meta: { page, limit: safeLimit, total, totalPages: Math.max(1, Math.ceil(total / safeLimit)) },
  };
}

export async function markContactRead(id, isRead, ip) {
  const updated = await ContactMsg.findByIdAndUpdate(
    id,
    { $set: { isRead: Boolean(isRead) } },
    { new: true }
  ).lean();
  if (!updated) {
    throw new AppError("Contact message not found", 404, "NOT_FOUND");
  }
  await recordAuditLog({
    action: "UPDATE",
    entity: "ContactMsg",
    entityId: id,
    details: { isRead: Boolean(isRead) },
    ip,
  });
  return updated;
}
