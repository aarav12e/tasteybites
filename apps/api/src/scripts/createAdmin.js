import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const adminId =
      process.argv[2] || (await rl.question("Enter unique ADMIN_ID (e.g. tasteiy_owner): "));
    const password =
      process.argv[3] || (await rl.question("Enter strong admin password (min 10 chars): "));

    if (!adminId || password.length < 10) {
      console.error("Error: ADMIN_ID is required and password must be at least 10 characters.");
      process.exit(1);
    }

    const hash = await bcrypt.hash(password, 12);

    console.log("\n=== Tasteiy Admin Bootstrap Credentials ===");
    console.log("Add these to apps/api/.env (or Render Environment):\n");
    console.log(`ADMIN_ID=${adminId}`);
    console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
  } finally {
    rl.close();
  }
}

main();
