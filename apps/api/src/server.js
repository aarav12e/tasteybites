import { createApp } from "./app.js";
import { verifyCloudinaryConnection } from "./config/cloudinary.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { isRazorpayConfigured } from "./config/razorpay.js";
import { expireAbandonedPendingOrders } from "./modules/orders/service.js";

function printStartupSummary({ dbInfo, cloudinaryInfo }) {
  const dbStatus = dbInfo.connected
    ? `CONNECTED (${dbInfo.name} @ ${dbInfo.host})`
    : "DISCONNECTED";

  const clStatus = !cloudinaryInfo.configured
    ? "NOT CONFIGURED (set CLOUDINARY_* in .env)"
    : cloudinaryInfo.connected
      ? `CONNECTED (cloud: ${cloudinaryInfo.cloudName})`
      : `FAILED (${cloudinaryInfo.error || "check credentials"})`;

  const rpStatus = isRazorpayConfigured() ? "CONFIGURED" : "NOT CONFIGURED";

  const lines = [
    "",
    "┌────────────────────────────────────────────────────────────┐",
    "│                  TASTEIY API SERVER READY                  │",
    "├────────────────────────────────────────────────────────────┤",
    `│  Port       : ${String(env.PORT).padEnd(45)}│`,
    `│  URL        : ${`http://localhost:${env.PORT}`.padEnd(45)}│`,
    `│  Health     : ${`http://localhost:${env.PORT}/api/v1/health`.padEnd(45)}│`,
    `│  Mode       : ${env.NODE_ENV.padEnd(45)}│`,
    `│  MongoDB    : ${dbStatus.slice(0, 45).padEnd(45)}│`,
    `│  Cloudinary : ${clStatus.slice(0, 45).padEnd(45)}│`,
    `│  Razorpay   : ${rpStatus.slice(0, 45).padEnd(45)}│`,
    "└────────────────────────────────────────────────────────────┘",
    "",
  ];
  console.log(lines.join("\n"));
}

async function startServer() {
  const dbInfo = await connectDB();
  const cloudinaryInfo = await verifyCloudinaryConnection();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    if (env.NODE_ENV === "production") {
      logger.info(
        {
          port: env.PORT,
          mongo: dbInfo.connected ? `${dbInfo.name}@${dbInfo.host}` : "disconnected",
          cloudinary: cloudinaryInfo.connected ? cloudinaryInfo.cloudName : "not_connected",
        },
        `Tasteiy API listening on port ${env.PORT}`
      );
    } else {
      printStartupSummary({ dbInfo, cloudinaryInfo });
    }
  });

  // Auto-expire pending orders older than 30 minutes every 10 minutes
  const expiryInterval = setInterval(async () => {
    try {
      const expiredCount = await expireAbandonedPendingOrders();
      if (expiredCount > 0) {
        logger.info({ expiredCount }, "Expired abandoned pending orders");
      }
    } catch (err) {
      logger.warn({ err }, "Order expiry job failed");
    }
  }, 10 * 60 * 1000);
  expiryInterval.unref();

  const shutdown = (signal) => {
    logger.info({ signal }, "Graceful shutdown initiated");
    clearInterval(expiryInterval);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((err) => {
  logger.error({ err }, "Failed to start Tasteiy API");
  process.exit(1);
});
