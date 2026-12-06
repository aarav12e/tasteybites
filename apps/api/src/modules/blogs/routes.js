import { Router } from "express";
import {
  blogCreateSchema,
  blogQuerySchema,
  blogUpdateSchema,
  mongoIdSchema,
} from "@tasteiy/shared";
import { z } from "zod";
import { requireAdmin } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const idParam = z.object({ id: mongoIdSchema });

export const publicBlogRouter = Router();
publicBlogRouter.get("/", validate(blogQuerySchema, "query"), controller.listPublic);
publicBlogRouter.get("/:slug", controller.getBySlug);

export const adminBlogRouter = Router();
adminBlogRouter.use(requireAdmin);
adminBlogRouter.get("/", validate(blogQuerySchema, "query"), controller.listAdmin);
adminBlogRouter.get("/:id", validate(idParam, "params"), controller.getAdminById);
adminBlogRouter.post("/", validate(blogCreateSchema), controller.create);
adminBlogRouter.put(
  "/:id",
  validate(idParam, "params"),
  validate(blogUpdateSchema),
  controller.update
);
adminBlogRouter.delete("/:id", validate(idParam, "params"), controller.remove);
