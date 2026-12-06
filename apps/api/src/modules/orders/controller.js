import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as orderService from "./service.js";

export const create = asyncHandler(async (req, res) => {
  const result = await orderService.createOrder(req.body);
  return sendSuccess(res, result, undefined, 201);
});

export const track = asyncHandler(async (req, res) => {
  const order = await orderService.trackOrder(req.params.orderNumber, req.query.contact);
  return sendSuccess(res, order);
});

export const listAdmin = asyncHandler(async (req, res) => {
  const { items, meta } = await orderService.listAdminOrders({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    status: req.query.status,
    search: req.query.search,
  });
  return sendSuccess(res, items, meta);
});

export const getAdminById = asyncHandler(async (req, res) => {
  const order = await orderService.getAdminOrderById(req.params.id);
  return sendSuccess(res, order);
});

export const updateAdmin = asyncHandler(async (req, res) => {
  const order = await orderService.updateAdminOrder(req.params.id, req.body, req.ip);
  return sendSuccess(res, order);
});

export const refundAdmin = asyncHandler(async (req, res) => {
  const order = await orderService.refundAdminOrder(req.params.id, req.body, req.ip);
  return sendSuccess(res, order);
});
