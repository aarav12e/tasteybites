import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as testimonialService from "./service.js";

export const listPublic = asyncHandler(async (req, res) => {
  const { items, summary, meta } = await testimonialService.listPublicTestimonials(req.query);
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  return sendSuccess(res, { items, summary }, meta);
});

export const create = asyncHandler(async (req, res) => {
  const result = await testimonialService.createTestimonial(req.body);
  return sendSuccess(res, result, undefined, 201);
});

export const listAdmin = asyncHandler(async (req, res) => {
  const { items, meta } = await testimonialService.listAdminTestimonials({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    status: req.query.status,
    type: req.query.type,
  });
  return sendSuccess(res, items, meta);
});

export const updateAdmin = asyncHandler(async (req, res) => {
  const updated = await testimonialService.updateAdminTestimonial(req.params.id, req.body, req.ip);
  return sendSuccess(res, updated);
});

export const removeAdmin = asyncHandler(async (req, res) => {
  const result = await testimonialService.deleteAdminTestimonial(req.params.id, req.ip);
  return sendSuccess(res, result);
});
