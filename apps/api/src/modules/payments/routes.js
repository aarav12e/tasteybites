import express, { Router } from "express";
import { verifyPaymentSchema } from "@tasteiy/shared";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const router = Router();

router.post("/verify", validate(verifyPaymentSchema), controller.verifyPayment);
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  controller.webhook
);

export default router;
