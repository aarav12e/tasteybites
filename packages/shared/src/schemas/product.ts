import { z } from "zod";
import { imageAssetSchema, paginationQuerySchema, slugSchema } from "./common.js";

export const weightOptionSchema = z.object({
  label: z.string().trim().min(1).max(40),
  price: z.coerce.number().min(1),
  stock: z.coerce.number().int().min(0),
  sku: z.string().trim().min(1).max(60),
});

export const spiceLevelSchema = z.enum(["mild", "medium", "spicy", "sweet", "none"]);

export const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: slugSchema.optional(),
  description: z.string().trim().min(10).max(10000),
  shortDescription: z.string().trim().min(5).max(320),
  category: z.string().trim().min(1, "Category is required"),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  price: z.coerce.number().min(1, "Price must be positive"),
  compareAtPrice: z.coerce.number().min(0).optional().nullable(),
  currency: z.literal("INR").default("INR"),
  weightOptions: z.array(weightOptionSchema).max(10).default([]),
  images: z.array(imageAssetSchema).min(1, "At least one product image with alt text is required"),
  stock: z.coerce.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  ingredients: z.string().trim().max(1000).default(""),
  shelfLife: z.string().trim().max(120).default("30 days in airtight container"),
  spiceLevel: spiceLevelSchema.default("mild"),
  isVeg: z.boolean().default(true),
  seo: z
    .object({
      title: z.string().trim().max(120).optional(),
      description: z.string().trim().max(320).optional(),
    })
    .optional(),
});

export const productUpdateSchema = productCreateSchema.partial();

export const productQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().optional(),
  search: z.string().trim().max(100).optional(),
  tag: z.string().trim().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  featured: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
  inStock: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
  sort: z
    .enum(["newest", "price_asc", "price_desc", "rating", "popular"])
    .default("newest"),
});

export type WeightOption = z.infer<typeof weightOptionSchema>;
export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductQuery = z.infer<typeof productQuerySchema>;
