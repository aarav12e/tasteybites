import { Router } from "express";
import { uploadSignSchema } from "@tasteiy/shared";
import { requireAdmin } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const router = Router();
router.use(requireAdmin);
router.post("/sign", validate(uploadSignSchema), controller.signUpload);
router.delete("/*", controller.removeAsset);

export default router;
