import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as paymentService from "./service.js";

export const verifyPayment = asyncHandler(async (req, res) => {
  const order = await paymentService.verifyCheckoutPayment(req.body);
  return sendSuccess(res, order);
});

export const webhook = asyncHandler(async (req, res) => {
  const signature = req.get("x-razorpay-signature");
  const result = await paymentService.handleRazorpayWebhook(req.body, signature);
  return sendSuccess(res, result);
});
