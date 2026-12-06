import { Settings } from "../../models/Settings.js";
import { triggerNextRevalidate } from "../../utils/revalidate.js";
import { recordAuditLog } from "../audit/service.js";

export async function getStoreSettings() {
  let settings = await Settings.findOne({ key: "store" }).lean();
  if (!settings) {
    const created = await Settings.create({ key: "store" });
    settings = created.toObject();
  }
  return settings;
}

export async function checkPincodeServiceability(pincode) {
  const settings = await getStoreSettings();
  const blocked = settings.blockedPincodes || [];
  const serviceable = !blocked.includes(pincode);
  return {
    pincode,
    serviceable,
    estimatedDays: serviceable ? "3-5 business days" : null,
    freeShippingAbove: settings.freeShippingAbove,
    shippingFee: settings.shippingFee,
    message: serviceable
      ? "Great! We deliver fresh snacks to your pincode."
      : "Sorry, courier service is currently unavailable for this pincode.",
  };
}

export async function updateStoreSettings(payload, ip) {
  const updated = await Settings.findOneAndUpdate(
    { key: "store" },
    { $set: payload },
    { new: true, upsert: true }
  ).lean();

  await recordAuditLog({
    action: "UPDATE",
    entity: "Settings",
    entityId: "store",
    ip,
  });
  await triggerNextRevalidate(["/", "/shop", "/about", "/contact"]);
  return updated;
}
