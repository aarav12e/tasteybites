import { Router } from "express";
import { contactSchema, mongoIdSchema, newsletterSchema } from "@tasteiy/shared";
import { z } from "zod";
import { requireAdmin } from "../../middleware/auth.js";
import { formLimiter } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const idParam = z.object({ id: mongoIdSchema });

export const publicNewsletterRouter = Router();
publicNewsletterRouter.post("/", formLimiter, validate(newsletterSchema), controller.subscribe);

export const publicContactRouter = Router();
publicContactRouter.post("/", formLimiter, validate(contactSchema), controller.contact);

export const adminEngagementRouter = Router();
adminEngagementRouter.use(requireAdmin);
adminEngagementRouter.get("/subscribers", controller.listSubscribers);
adminEngagementRouter.get("/contacts", controller.listContacts);
adminEngagementRouter.patch("/contacts/:id", validate(idParam, "params"), controller.updateContact);
