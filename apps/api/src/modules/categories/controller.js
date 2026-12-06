import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as categoryService from "./service.js";

export const listPublic = asyncHandler(async (_req, res) => {
  const categories = await categoryService.listPublicCategories();
  res.setHeader("Cache-Control", "public, max-age=120, stale-while-revalidate=300");
  return sendSuccess(res, categories);
});

export const listAdmin = asyncHandler(async (_req, res) => {
  const categories = await categoryService.listAdminCategories();
  return sendSuccess(res, categories);
});

export const create = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body, req.ip);
  return sendSuccess(res, category, undefined, 201);
});

export const update = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body, req.ip);
  return sendSuccess(res, category);
});

export const remove = asyncHandler(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id, req.ip);
  return sendSuccess(res, result);
});
