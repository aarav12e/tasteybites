import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/apiResponse.js";

export const ADMIN_COOKIE_NAME = "tasteiy_admin_token";

export function getAdminCookieOptions() {
  const isProd = env.NODE_ENV === "production";
  const opts = {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  };
  if (env.COOKIE_DOMAIN) {
    opts.domain = env.COOKIE_DOMAIN;
  }
  return opts;
}

export function requireAdmin(req, _res, next) {
  const mutatingMethods = ["POST", "PUT", "PATCH", "DELETE"];
  if (mutatingMethods.includes(req.method)) {
    const requestedWith = req.get("x-requested-with");
    if (!requestedWith || requestedWith.toLowerCase() !== "xmlhttprequest") {
      return next(new AppError("Missing required CSRF header", 403, "CSRF_FAILED"));
    }
  }

  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) {
    return next(new AppError("Authentication required", 401, "UNAUTHORIZED"));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (!decoded || decoded.role !== "admin" || decoded.sub !== env.ADMIN_ID) {
      return next(new AppError("Invalid admin session", 401, "UNAUTHORIZED"));
    }
    req.admin = { id: decoded.sub, role: "admin" };
    return next();
  } catch {
    return next(new AppError("Session expired or invalid", 401, "UNAUTHORIZED"));
  }
}
