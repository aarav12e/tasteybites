import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export async function triggerNextRevalidate(paths = ["/", "/shop", "/blog"]) {
  if (!env.NEXT_REVALIDATE_URL || !env.REVALIDATE_SECRET) {
    return;
  }
  try {
    const url = new URL(env.NEXT_REVALIDATE_URL);
    url.searchParams.set("secret", env.REVALIDATE_SECRET);
    await fetch(url.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paths }),
    });
  } catch (err) {
    logger.warn({ err, paths }, "Next.js on-demand revalidation call failed");
  }
}
