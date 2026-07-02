import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { connectDb, createUser, findUserByEmail, closeDb } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JSON_PATH = path.join(__dirname, "data", "users.json");

async function migrate() {
  if (!fs.existsSync(JSON_PATH)) {
    console.log("No local users.json to migrate.");
    return;
  }

  const localUsers = JSON.parse(fs.readFileSync(JSON_PATH, "utf-8"));
  if (!localUsers.length) {
    console.log("No users in local file.");
    return;
  }

  await connectDb();

  for (const user of localUsers) {
    const exists = await findUserByEmail(user.email);
    if (exists) {
      console.log(`Skipped (already in Atlas): ${user.email}`);
      continue;
    }

    await createUser({
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      createdAt: user.createdAt,
    });
    console.log(`Migrated: ${user.email}`);
  }

  await closeDb();
  console.log("Migration complete.");
}

migrate().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
