import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "testcustomer@example.com";

  const customerRole = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
  if (!customerRole) throw new Error("CUSTOMER role not found");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`✓ User already exists: ${existing.email} (id: ${existing.id})`);
    // Update password to ensure it matches
    const hashed = await bcrypt.hash("Test@123", 12);
    await prisma.user.update({
      where: { id: existing.id },
      data: { password: hashed, phone: "9999999999", isActive: true, failedLoginAttempts: 0, lockedUntil: null },
    });
    console.log("✓ Password reset to Test@123");
    return;
  }

  const hashed = await bcrypt.hash("Test@123", 12);

  const user = await prisma.user.create({
    data: {
      email,
      name: "Test Customer",
      phone: "9999999999",
      password: hashed,
      roleId: customerRole.id,
      isActive: true,
    },
    include: { role: true },
  });

  console.log("✓ Created test customer:");
  console.log(`  ID:    ${user.id}`);
  console.log(`  Email: ${user.email}`);
  console.log(`  Name:  ${user.name}`);
  console.log(`  Phone: ${user.phone}`);
  console.log(`  Role:  ${user.role.name}`);
  console.log(`  Pass:  Test@123`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
