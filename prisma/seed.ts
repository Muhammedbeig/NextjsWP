import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";

function fail(message: string): never {
  console.error(`Seed failed: ${message}`);
  process.exit(1);
}

async function main() {
  const url = process.env.DATABASE_URL;
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Admin";

  if (!url) fail("DATABASE_URL is not set (see .env.example)");
  if (!email) fail("SEED_ADMIN_EMAIL is not set (see .env.example)");
  if (!password) fail("SEED_ADMIN_PASSWORD is not set (see .env.example)");
  if (password.length < 12) fail("SEED_ADMIN_PASSWORD must be at least 12 characters");

  const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
  try {
    const passwordHash = await hashPassword(password);
    const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
    await db.user.upsert({
      where: { email },
      update: { name, passwordHash, role: "ADMIN" },
      create: { email, name, passwordHash, role: "ADMIN" },
    });
    console.log(`Admin ${existing ? "updated" : "created"}: ${email}`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
