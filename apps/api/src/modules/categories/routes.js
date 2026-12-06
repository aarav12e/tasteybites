import { Router } from "express";
import { categoryCreateSchema, categoryUpdateSchema, mongoIdSchema } from "@tasteiy/shared";
import { z } from "zod";
import { requireAdmin } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const idParam = z.object({ id: mongoIdSchema });

export const publicCategoryRouter = Router();
publicCategoryRouter.get("/", controller.listPublic);

export const adminCategoryRouter = Router();
adminCategoryRouter.use(requireAdmin);
adminCategoryRouter.get("/", controller.listAdmin);
adminCategoryRouter.post("/", validate(categoryCreateSchema), controller.create);
adminCategoryRouter.put(
  "/:id",
  validate(idParam, "params"),
  validate(categoryUpdateSchema),
  controller.update
);
adminCategoryRouter.delete("/:id", validate(idParam, "params"), controller.remove);
