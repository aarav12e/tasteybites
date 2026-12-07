import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import mongoSanitize from "express-mongo-sanitize";
import helmet from "helmet";
import hpp from "hpp";
import morgan from "morgan";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { globalLimiter } from "./middleware/rateLimit.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import adminAuthRouter from "./modules/auth/routes.js";
import { adminBlogRouter, publicBlogRouter } from "./modules/blogs/routes.js";
import { adminCategoryRouter, publicCategoryRouter } from "./modules/categories/routes.js";
import { adminCouponRouter, publicCouponRouter } from "./modules/coupons/routes.js";
import {
  adminEngagementRouter,
  publicContactRouter,
  publicNewsletterRouter,
} from "./modules/engagement/routes.js";
import { adminOrderRouter, publicOrderRouter } from "./modules/orders/routes.js";
import * as paymentController from "./modules/payments/controller.js";
import { verifyPaymentSchema } from "@tasteiy/shared";
import { validate } from "./middleware/validate.js";
import { adminProductRouter, publicProductRouter } from "./modules/products/routes.js";
import { adminSettingsRouter, publicSettingsRouter } from "./modules/settings/routes.js";
import {
  adminTestimonialRouter,
  publicTestimonialRouter,
} from "./modules/testimonials/routes.js";
import adminUploadRouter from "./modules/uploads/routes.js";
import userRouter from "./modules/users/routes.js";
import { sendSuccess } from "./utils/apiResponse.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(requestIdMiddleware);
  app.use(helmet());
  const allowedOrigins = new Set(
    [env.CLIENT_URL, ...env.ALLOWED_ORIGINS].map((origin) => origin.trim().replace(/\/+$/, ""))
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        const normalizedOrigin = origin ? origin.trim().replace(/\/+$/, "") : "";
        if (!normalizedOrigin || allowedOrigins.has(normalizedOrigin)) {
          return callback(null, true);
        }
        logger.warn({ origin: normalizedOrigin }, "Blocked request from disallowed CORS origin");
        return callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true,
    })
  );
  app.use(compression());

  if (env.NODE_ENV === "development") {
    app.use(morgan("dev"));
  } else if (env.NODE_ENV === "production") {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on("finish", () => {
        logger.info({
          requestId: req.id,
          method: req.method,
          url: req.originalUrl,
          statusCode: res.statusCode,
          durationMs: Date.now() - start,
        });
      });
      next();
    });
  }

  // Health endpoints
  const healthHandler = (_req, res) =>
    sendSuccess(res, {
      status: "ok",
      service: "tasteiy-api",
      timestamp: new Date().toISOString(),
    });
  app.get("/api/health", healthHandler);
  app.get("/api/v1/health", healthHandler);

  // Razorpay webhook must receive raw JSON buffer BEFORE express.json()
  app.post(
    "/api/v1/payments/webhook",
    express.raw({ type: "application/json" }),
    paymentController.webhook
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use(hpp());
  app.use("/api/v1", globalLimiter);

  // Public API routes
  app.use("/api/v1/products", publicProductRouter);
  app.use("/api/v1/categories", publicCategoryRouter);
  app.use("/api/v1/blogs", publicBlogRouter);
  app.use("/api/v1/testimonials", publicTestimonialRouter);
  app.use("/api/v1/orders", publicOrderRouter);
  app.post(
    "/api/v1/payments/verify",
    validate(verifyPaymentSchema),
    paymentController.verifyPayment
  );
  app.use("/api/v1/coupons", publicCouponRouter);
  app.use("/api/v1/newsletter", publicNewsletterRouter);
  app.use("/api/v1/contact", publicContactRouter);
  app.use("/api/v1", publicSettingsRouter);
  app.use("/api/v1/account", userRouter);

  // Admin API routes (JWT cookie + CSRF header required on mutating actions)
  app.use("/api/v1/admin", adminAuthRouter);
  app.use("/api/v1/admin/products", adminProductRouter);
  app.use("/api/v1/admin/categories", adminCategoryRouter);
  app.use("/api/v1/admin/blogs", adminBlogRouter);
  app.use("/api/v1/admin/orders", adminOrderRouter);
  app.use("/api/v1/admin/testimonials", adminTestimonialRouter);
  app.use("/api/v1/admin/coupons", adminCouponRouter);
  app.use("/api/v1/admin/uploads", adminUploadRouter);
  app.use("/api/v1/admin/settings", adminSettingsRouter);
  app.use("/api/v1/admin", adminEngagementRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
