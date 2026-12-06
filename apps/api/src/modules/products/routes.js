import { Router } from "express";
import {
  mongoIdSchema,
  productCreateSchema,
  productQuerySchema,
  productUpdateSchema,
} from "@tasteiy/shared";
import { z } from "zod";
import { requireAdmin } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const idParam = z.object({ id: mongoIdSchema });

export const publicProductRouter = Router();
publicProductRouter.get("/", validate(productQuerySchema, "query"), controller.listPublic);
publicProductRouter.get("/:slug", controller.getBySlug);

export const adminProductRouter = Router();
adminProductRouter.use(requireAdmin);
adminProductRouter.get("/", validate(productQuerySchema, "query"), controller.listAdmin);
adminProductRouter.get("/:id", validate(idParam, "params"), controller.getAdminById);
adminProductRouter.post("/", validate(productCreateSchema), controller.create);
adminProductRouter.put(
  "/:id",
  validate(idParam, "params"),
  validate(productUpdateSchema),
  controller.update
);
adminProductRouter.delete("/:id", validate(idParam, "params"), controller.remove);
