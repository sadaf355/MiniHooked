import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

// Load backend/.env when run locally without pre-populated environment variables
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const prisma = new PrismaClient();
const BCRYPT_ROUNDS = 10;

async function main() {
  const rawEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!rawEmail || !rawEmail.trim() || !adminPassword) {
    console.error("Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment.");
    process.exitCode = 1;
    return;
  }

  const email = rawEmail.trim().toLowerCase();
  const hashedPassword = await bcrypt.hash(adminPassword, BCRYPT_ROUNDS);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: "ADMIN",
      isVerified: true,
      isBlocked: false,
      deletedAt: null,
    },
    create: {
      name: "Store Administrator",
      email,
      password: hashedPassword,
      role: "ADMIN",
      isVerified: true,
      isBlocked: false,
    },
    select: {
      id: true,
      email: true,
      role: true,
      isVerified: true,
      isBlocked: true,
    },
  });

  console.log(
    `Admin account synced for ${user.email} (role: ${user.role}, verified: ${user.isVerified}, active: ${!user.isBlocked}).`,
  );
}

main()
  .catch((err) => {
    console.error("Failed to reset admin account:", err.message || err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
