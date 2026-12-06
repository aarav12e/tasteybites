import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as productService from "./service.js";

export const listPublic = asyncHandler(async (req, res) => {
  const { items, meta } = await productService.listProducts(req.query, false);
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  return sendSuccess(res, items, meta);
});

export const getBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  return sendSuccess(res, product);
});

export const listAdmin = asyncHandler(async (req, res) => {
  const { items, meta } = await productService.listProducts(req.query, true);
  return sendSuccess(res, items, meta);
});

export const getAdminById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  return sendSuccess(res, product);
});

export const create = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body, req.ip);
  return sendSuccess(res, product, undefined, 201);
});

export const update = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body, req.ip);
  return sendSuccess(res, product);
});

export const remove = asyncHandler(async (req, res) => {
  const result = await productService.deleteProduct(req.params.id, req.ip);
  return sendSuccess(res, result);
});
