import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  ADMIN_PATH: z
    .string()
    .min(6, "ADMIN_PATH must be at least 6 characters")
    .regex(/^[a-z0-9-]+$/i, "ADMIN_PATH must be URL-safe"),
  REVALIDATE_SECRET: z.string().min(8, "REVALIDATE_SECRET is required"),
});

export function getServerEnv() {
  const parsed = serverEnvSchema.safeParse({
    ADMIN_PATH: process.env.ADMIN_PATH,
    REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid server environment variables: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`
    );
  }
  return parsed.data;
}
