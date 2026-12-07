import { ADMIN_COOKIE_NAME, getAdminCookieOptions } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { env } from "../../config/env.js";
import { recordAuditLog } from "../audit/service.js";
import * as authService from "./service.js";

export const login = asyncHandler(async (req, res) => {
  const { token, adminId } = await authService.loginAdmin({
    ...req.body,
    ip: req.ip,
  });
  res.cookie(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
  return sendSuccess(res, { adminId });
});

export const logout = asyncHandler(async (req, res) => {
  const opts = getAdminCookieOptions();
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path,
    ...(opts.domain ? { domain: opts.domain } : {}),
  });
  await recordAuditLog({
    action: "LOGOUT",
    entity: "Admin",
    entityId: req.admin?.id || env.ADMIN_ID,
    ip: req.ip,
  });
  return sendSuccess(res, { loggedOut: true });
});

export const me = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    adminId: req.admin.id,
  });
});

export const stats = asyncHandler(async (_req, res) => {
  const data = await authService.getDashboardStats();
  return sendSuccess(res, data);
});

export const auditLogs = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 25;
  const { items, meta } = await authService.getAuditLogs(page, limit);
  return sendSuccess(res, items, meta);
});

export const customers = asyncHandler(async (_req, res) => {
  const data = await authService.getCustomerCrmOverview();
  return sendSuccess(res, data);
});
