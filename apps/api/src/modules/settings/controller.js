import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as settingsService from "./service.js";

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getStoreSettings();
  res.setHeader("Cache-Control", "public, max-age=120, stale-while-revalidate=300");
  return sendSuccess(res, settings);
});

export const checkPincode = asyncHandler(async (req, res) => {
  const result = await settingsService.checkPincodeServiceability(req.body.pincode);
  return sendSuccess(res, result);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const updated = await settingsService.updateStoreSettings(req.body, req.ip);
  return sendSuccess(res, updated);
});
