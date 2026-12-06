import { AuditLog } from "../../models/AuditLog.js";
import { logger } from "../../config/logger.js";

export async function recordAuditLog({ action, entity, entityId = "", details = {}, ip = "" }) {
  try {
    await AuditLog.create({
      action,
      entity,
      entityId: String(entityId || ""),
      details,
      ip,
    });
  } catch (err) {
    logger.warn({ err, action, entity }, "Failed to write audit log");
  }
}
