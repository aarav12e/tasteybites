import { Router } from "express";
import {
  couponCreateSchema,
  couponUpdateSchema,
  couponValidateSchema,
  mongoIdSchema,
} from "@tasteiy/shared";
import { z } from "zod";
import { requireAdmin } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const idParam = z.object({ id: mongoIdSchema });

export const publicCouponRouter = Router();
publicCouponRouter.post("/validate", validate(couponValidateSchema), controller.validateCode);

export const adminCouponRouter = Router();
adminCouponRouter.use(requireAdmin);
adminCouponRouter.get("/", controller.listAdmin);
adminCouponRouter.post("/", validate(couponCreateSchema), controller.create);
adminCouponRouter.put(
  "/:id",
  validate(idParam, "params"),
  validate(couponUpdateSchema),
  controller.update
);
adminCouponRouter.delete("/:id", validate(idParam, "params"), controller.remove);
