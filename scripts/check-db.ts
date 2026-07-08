import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const roles = await prisma.role.findMany();
  console.log("ROLES:", JSON.stringify(roles, null, 2));

  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, isActive: true, role: { select: { name: true } } },
    take: 20,
  });
  console.log("USERS:", JSON.stringify(users, null, 2));
}

main().finally(() => prisma.$disconnect());
