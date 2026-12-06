import { Router } from "express";
import {
  mongoIdSchema,
  testimonialAdminUpdateSchema,
  testimonialCreateSchema,
  testimonialQuerySchema,
} from "@tasteiy/shared";
import { z } from "zod";
import { requireAdmin } from "../../middleware/auth.js";
import { formLimiter } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const idParam = z.object({ id: mongoIdSchema });

export const publicTestimonialRouter = Router();
publicTestimonialRouter.get("/", validate(testimonialQuerySchema, "query"), controller.listPublic);
publicTestimonialRouter.post("/", formLimiter, validate(testimonialCreateSchema), controller.create);

export const adminTestimonialRouter = Router();
adminTestimonialRouter.use(requireAdmin);
adminTestimonialRouter.get("/", controller.listAdmin);
adminTestimonialRouter.patch(
  "/:id",
  validate(idParam, "params"),
  validate(testimonialAdminUpdateSchema),
  controller.updateAdmin
);
adminTestimonialRouter.delete("/:id", validate(idParam, "params"), controller.removeAdmin);
