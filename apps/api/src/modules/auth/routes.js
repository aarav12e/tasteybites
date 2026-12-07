import { Router } from "express";
import { adminLoginSchema } from "@tasteiy/shared";
import { requireAdmin } from "../../middleware/auth.js";
import { authLimiter } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const router = Router();

router.post("/login", authLimiter, validate(adminLoginSchema), controller.login);
router.post("/logout", requireAdmin, controller.logout);
router.get("/me", requireAdmin, controller.me);
router.get("/stats", requireAdmin, controller.stats);
router.get("/customers", requireAdmin, controller.customers);
router.get("/audit-logs", requireAdmin, controller.auditLogs);

export default router;
