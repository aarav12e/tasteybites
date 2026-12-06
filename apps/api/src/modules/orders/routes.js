import { Router } from "express";
import {
  createOrderSchema,
  mongoIdSchema,
  refundOrderSchema,
  trackOrderQuerySchema,
  updateOrderAdminSchema,
} from "@tasteiy/shared";
import { z } from "zod";
import { requireAdmin } from "../../middleware/auth.js";
import { paymentLimiter } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const idParam = z.object({ id: mongoIdSchema });

export const publicOrderRouter = Router();
publicOrderRouter.post("/", paymentLimiter, validate(createOrderSchema), controller.create);
publicOrderRouter.get(
  "/track/:orderNumber",
  validate(trackOrderQuerySchema, "query"),
  controller.track
);

export const adminOrderRouter = Router();
adminOrderRouter.use(requireAdmin);
adminOrderRouter.get("/", controller.listAdmin);
adminOrderRouter.get("/:id", validate(idParam, "params"), controller.getAdminById);
adminOrderRouter.patch(
  "/:id",
  validate(idParam, "params"),
  validate(updateOrderAdminSchema),
  controller.updateAdmin
);
adminOrderRouter.post(
  "/:id/refund",
  validate(idParam, "params"),
  validate(refundOrderSchema),
  controller.refundAdmin
);
