import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const rateLimitHandler = (_req, res) => {
  res.status(429).json({
    success: false,
    message: "Too many requests, please try again later.",
    code: "RATE_LIMIT_EXCEEDED",
  });
};

export const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === "/api/v1/payments/webhook" || req.path === "/payments/webhook",
  handler: rateLimitHandler,
});

export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: env.FORM_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: env.PAYMENT_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});
