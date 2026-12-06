import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as couponService from "./service.js";

export const validateCode = asyncHandler(async (req, res) => {
  const result = await couponService.validateCoupon(req.body.code, req.body.subtotal);
  return sendSuccess(res, result);
});

export const listAdmin = asyncHandler(async (_req, res) => {
  const coupons = await couponService.listAdminCoupons();
  return sendSuccess(res, coupons);
});

export const create = asyncHandler(async (req, res) => {
  const coupon = await couponService.createCoupon(req.body, req.ip);
  return sendSuccess(res, coupon, undefined, 201);
});

export const update = asyncHandler(async (req, res) => {
  const coupon = await couponService.updateCoupon(req.params.id, req.body, req.ip);
  return sendSuccess(res, coupon);
});

export const remove = asyncHandler(async (req, res) => {
  const result = await couponService.deleteCoupon(req.params.id, req.ip);
  return sendSuccess(res, result);
});
