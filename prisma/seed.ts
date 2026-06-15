import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin12345";

  const userEmail = process.env.USER_EMAIL ?? "user@example.com";
  const userPassword = process.env.USER_PASSWORD ?? "user12345";

  const adminHash = await bcrypt.hash(adminPassword, 10);
  const userHash = await bcrypt.hash(userPassword, 10);

  await prisma.user.upsert({
    where: {
      email: adminEmail,
    },
    update: {
      password: adminHash,
      name: "Admin",
      role: Role.ADMIN,
    },
    create: {
      email: adminEmail,
      password: adminHash,
      name: "Admin",
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: {
      email: userEmail,
    },
    update: {
      password: userHash,
      name: "User",
      role: Role.USER,
    },
    create: {
      email: userEmail,
      password: userHash,
      name: "User",
      role: Role.USER,
    },
  });

  console.log("Seed completed");
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
  console.log(`User: ${userEmail} / ${userPassword}`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
