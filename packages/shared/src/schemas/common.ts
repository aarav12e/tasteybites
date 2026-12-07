import { z } from "zod";

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const mongoIdRegex = /^[a-f\d]{24}$/i;

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(140)
  .regex(slugRegex, "Slug must contain lowercase letters, numbers, and hyphens only");

export const gpsLocationSchema = z
  .string()
  .trim()
  .max(500, "GPS location must be 500 characters or fewer")
  .refine(
    (val) => {
      if (!val) return true;
      return (
        /^https?:\/\/\S+$/i.test(val) ||
        /^-?\d{1,2}(\.\d+)?,\s*-?\d{1,3}(\.\d+)?$/.test(val)
      );
    },
    {
      message:
        "Paste a valid Google Maps link (https://...) or GPS coordinates (e.g. 25.5941, 85.1376)",
    }
  )
  .optional()
  .default("");

export const mongoIdSchema = z.string().regex(mongoIdRegex, "Invalid ID format");

export const imageAssetSchema = z.object({
  url: z
    .string()
    .trim()
    .refine((val) => val.startsWith("/") || /^https?:\/\//i.test(val), {
      message: "Valid image URL or path is required",
    }),
  publicId: z.string().trim().min(1, "Cloudinary publicId is required"),
  alt: z.string().trim().min(2, "Image alt text is mandatory for SEO & accessibility").max(200),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type ImageAsset = z.infer<typeof imageAssetSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
