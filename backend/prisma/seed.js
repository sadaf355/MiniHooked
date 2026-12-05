import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import env from "../src/config/env.js";
const prisma = new PrismaClient();
async function main() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD before running the seed. No default admin credentials are provided.",
    );
  }
  // Intentionally non-destructive: never wipe an existing production database.
  const existing = await prisma.user.findUnique({
    where: { email: env.ADMIN_EMAIL.toLowerCase() },
  });
  if (!existing) {
    await prisma.user.create({
      data: {
        name: "Store Administrator",
        email: env.ADMIN_EMAIL.toLowerCase(),
        password: await bcrypt.hash(env.ADMIN_PASSWORD, 12),
        role: "ADMIN",
        isVerified: true,
      },
    });
    console.log(`Created admin account ${env.ADMIN_EMAIL}`);
  } else if (existing.role !== "ADMIN")
    throw new Error("ADMIN_EMAIL is already used by a non-admin account.");
  const settings = await prisma.storeSetting.findFirst();
  if (!settings) await prisma.storeSetting.create({ data: {} });
  console.log(
    "Seed complete: admin account and empty store settings only; no demo customers or orders created.",
  );
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
