import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as blogService from "./service.js";

export const listPublic = asyncHandler(async (req, res) => {
  const { items, meta } = await blogService.listBlogs(req.query, false);
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  return sendSuccess(res, items, meta);
});

export const getBySlug = asyncHandler(async (req, res) => {
  const post = await blogService.getBlogBySlug(req.params.slug);
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  return sendSuccess(res, post);
});

export const listAdmin = asyncHandler(async (req, res) => {
  const { items, meta } = await blogService.listBlogs(req.query, true);
  return sendSuccess(res, items, meta);
});

export const getAdminById = asyncHandler(async (req, res) => {
  const post = await blogService.getBlogById(req.params.id);
  return sendSuccess(res, post);
});

export const create = asyncHandler(async (req, res) => {
  const post = await blogService.createBlog(req.body, req.ip);
  return sendSuccess(res, post, undefined, 201);
});

export const update = asyncHandler(async (req, res) => {
  const post = await blogService.updateBlog(req.params.id, req.body, req.ip);
  return sendSuccess(res, post);
});

export const remove = asyncHandler(async (req, res) => {
  const result = await blogService.deleteBlog(req.params.id, req.ip);
  return sendSuccess(res, result);
});
