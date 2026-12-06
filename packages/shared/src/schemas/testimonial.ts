import { z } from "zod";
import { imageAssetSchema, paginationQuerySchema } from "./common.js";

export const testimonialCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  city: z.string().trim().min(2, "City is required").max(80),
  email: z.string().trim().email("Valid email required").optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5),
  message: z.string().trim().min(10, "Please share at least 10 characters").max(1000),
  type: z.enum(["review", "suggestion"]).default("review"),
  photo: imageAssetSchema.optional().nullable(),
  website: z.string().max(0).optional().default(""), // honeypot field
});

export const testimonialAdminUpdateSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  isFeatured: z.boolean().optional(),
});

export const testimonialQuerySchema = paginationQuerySchema.extend({
  type: z.enum(["review", "suggestion"]).optional(),
  featured: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
});

export type TestimonialCreateInput = z.infer<typeof testimonialCreateSchema>;
export type TestimonialAdminUpdateInput = z.infer<typeof testimonialAdminUpdateSchema>;
export type TestimonialQuery = z.infer<typeof testimonialQuerySchema>;
