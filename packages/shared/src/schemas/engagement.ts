import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  website: z.string().max(0).optional().default(""),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().max(20).optional().default(""),
  subject: z.string().trim().max(120).optional().default("General Enquiry"),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(0).optional().default(""),
});

export const pincodeCheckSchema = z.object({
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian pincode"),
});

export const adminLoginSchema = z.object({
  adminId: z.string().trim().min(3, "Admin ID is required"),
  password: z.string().min(6, "Password is required"),
  totpCode: z.string().trim().max(10).optional(),
});

export const uploadSignSchema = z.object({
  folder: z.enum(["products", "blogs", "categories", "testimonials"]),
  filename: z.string().trim().max(160).optional(),
});

export const settingsUpdateSchema = z.object({
  shippingFee: z.coerce.number().min(0),
  freeShippingAbove: z.coerce.number().min(0),
  announcement: z.object({
    enabled: z.boolean().default(true),
    text: z.string().trim().max(200),
    link: z.string().trim().max(200).optional().default("/shop"),
  }),
  socials: z.object({
    instagram: z.string().trim().max(200).optional().default(""),
    whatsapp: z.string().trim().max(40).optional().default(""),
    facebook: z.string().trim().max(200).optional().default(""),
    youtube: z.string().trim().max(200).optional().default(""),
  }),
  fssai: z.string().trim().max(40).default("10024000000000"),
  supportEmail: z.string().trim().email().default("namaste@tasteiy.com"),
  supportPhone: z.string().trim().max(30).default("+91 98765 43210"),
  blockedPincodes: z.array(z.string().trim().regex(/^[1-9][0-9]{5}$/)).default([]),
  serviceableStates: z.array(z.string().trim()).default([]),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type UploadSignInput = z.infer<typeof uploadSignSchema>;
export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;
