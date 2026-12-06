import { Router } from "express";
import { pincodeCheckSchema, settingsUpdateSchema } from "@tasteiy/shared";
import { requireAdmin } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

export const publicSettingsRouter = Router();
publicSettingsRouter.get("/settings", controller.getPublicSettings);
publicSettingsRouter.post("/pincode-check", validate(pincodeCheckSchema), controller.checkPincode);

export const adminSettingsRouter = Router();
adminSettingsRouter.use(requireAdmin);
adminSettingsRouter.get("/", controller.getPublicSettings);
adminSettingsRouter.put("/", validate(settingsUpdateSchema), controller.updateSettings);
