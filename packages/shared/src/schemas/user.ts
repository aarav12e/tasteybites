import { z } from "zod";
import { gpsLocationSchema } from "./common.js";

export const indianPhoneRegex = /^(\+91)?[6-9]\d{9}$/;
export const indianPincodeRegex = /^[1-9][0-9]{5}$/;

export const userAddressInputSchema = z.object({
  label: z.string().trim().min(1, "Address label is required").max(40).default("Home"),
  line1: z.string().trim().min(4, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z.string().trim().regex(indianPincodeRegex, "Enter a valid 6-digit Indian pincode"),
  country: z.string().trim().min(2).max(60).default("India"),
  gpsLocation: gpsLocationSchema,
  isDefault: z.boolean().optional().default(false),
});

export const userAddressUpdateSchema = userAddressInputSchema.partial();

export const userProfileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  phone: z
    .string()
    .trim()
    .refine((val) => val === "" || indianPhoneRegex.test(val), {
      message: "Enter a valid 10-digit Indian mobile number",
    }),
});

export type UserAddressInput = z.infer<typeof userAddressInputSchema>;
export type UserAddressUpdateInput = z.infer<typeof userAddressUpdateSchema>;
export type UserProfileUpdateInput = z.infer<typeof userProfileUpdateSchema>;
