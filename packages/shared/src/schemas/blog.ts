import { z } from "zod";
import { imageAssetSchema, paginationQuerySchema, slugSchema } from "./common.js";

export const blogGalleryItemSchema = imageAssetSchema.extend({
  caption: z.string().trim().max(240).optional().default(""),
});

export const affiliateLinkSchema = z.object({
  label: z.string().trim().min(2).max(120),
  url: z.string().url("Valid affiliate URL required"),
  merchant: z.string().trim().min(1).max(80),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export const blogCreateSchema = z.object({
  title: z.string().trim().min(4).max(200),
  slug: slugSchema.optional(),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20, "Blog content is required"),
  coverImage: imageAssetSchema,
  gallery: z.array(blogGalleryItemSchema).max(20).default([]),
  affiliateLinks: z.array(affiliateLinkSchema).max(20).default([]),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
  category: z.string().trim().min(2).max(60).default("Heritage & Recipes"),
  status: z.enum(["draft", "published"]).default("draft"),
  publishedAt: z.coerce.date().optional().nullable(),
  seo: z
    .object({
      title: z.string().trim().max(120).optional(),
      description: z.string().trim().max(320).optional(),
      ogImage: z.string().url().optional().or(z.literal("")),
    })
    .optional(),
});

export const blogUpdateSchema = blogCreateSchema.partial();

export const blogQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().optional(),
  tag: z.string().trim().optional(),
  search: z.string().trim().max(100).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export type BlogGalleryItem = z.infer<typeof blogGalleryItemSchema>;
export type AffiliateLink = z.infer<typeof affiliateLinkSchema>;
export type BlogCreateInput = z.infer<typeof blogCreateSchema>;
export type BlogUpdateInput = z.infer<typeof blogUpdateSchema>;
export type BlogQuery = z.infer<typeof blogQuerySchema>;
