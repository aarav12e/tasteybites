import { sendSuccess } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import * as userService from "./service.js";

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await userService.getOrCreateProfile(req.user);
  return sendSuccess(res, profile);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await userService.updateProfile(req.user, req.body);
  return sendSuccess(res, profile);
});

export const addAddress = asyncHandler(async (req, res) => {
  const profile = await userService.addAddress(req.user, req.body);
  return sendSuccess(res, profile, undefined, 201);
});

export const updateAddress = asyncHandler(async (req, res) => {
  const profile = await userService.updateAddress(req.user, req.params.addressId, req.body);
  return sendSuccess(res, profile);
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const profile = await userService.deleteAddress(req.user, req.params.addressId);
  return sendSuccess(res, profile);
});

export const listOrders = asyncHandler(async (req, res) => {
  const orders = await userService.listUserOrders(req.user);
  return sendSuccess(res, orders);
});
