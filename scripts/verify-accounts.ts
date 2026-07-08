/**
 * Verifies all default seeded accounts exist in DB with correct roles
 * and that passwords hash-verify correctly.
 *
 * Run: npx tsx scripts/verify-accounts.ts
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

interface AccountSpec {
  email: string;
  password: string;
  role: string;
  access: string;
}

const ACCOUNTS: AccountSpec[] = [
  { email: "admin@gmail.com",    password: "admin@123",    role: "ADMIN",    access: "Full admin access" },
  { email: "manager@gmail.com",  password: "manager@123",  role: "MANAGER",  access: "Admin access (restricted actions)" },
  { email: "viewer@gmail.com",   password: "viewer@123",   role: "VIEWER",   access: "Read-only admin (pending Phase impl.)" },
  { email: "customer@gmail.com", password: "customer@123", role: "CUSTOMER", access: "Customer area only" },
];

interface Result {
  email: string;
  role: string;
  exists: boolean;
  passwordOk: boolean;
  roleOk: boolean;
  isActive: boolean;
  notes: string;
}

async function main() {
  console.log("\n🔍 Verifying default seeded accounts...\n");

  const results: Result[] = [];
  let allPassed = true;

  for (const spec of ACCOUNTS) {
    const user = await prisma.user.findUnique({
      where: { email: spec.email },
      select: {
        email: true,
        password: true,
        isActive: true,
        role: { select: { name: true } },
      },
    });

    const exists = !!user;
    const passwordOk =
  exists && user?.password
    ? await bcrypt.compare(spec.password, user.password)
    : false;
    const roleOk = exists ? user!.role.name === spec.role : false;
    const isActive = exists ? user!.isActive : false;

    const passed = exists && passwordOk && roleOk && isActive;
    if (!passed) allPassed = false;

    const status = passed ? "✅" : "❌";
    const notes: string[] = [];
    if (!exists) notes.push("user not found in DB");
    if (exists && !passwordOk) notes.push("password mismatch");
    if (exists && !roleOk) notes.push(`role is '${user!.role.name}', expected '${spec.role}'`);
    if (exists && !isActive) notes.push("account is inactive");

    results.push({
      email: spec.email,
      role: spec.role,
      exists,
      passwordOk,
      roleOk,
      isActive,
      notes: notes.length ? notes.join("; ") : "OK",
    });

    console.log(`${status} ${spec.role.padEnd(9)} | ${spec.email.padEnd(24)} | pwd: ${passwordOk ? "✓" : "✗"} | role: ${roleOk ? "✓" : "✗"} | active: ${isActive ? "✓" : "✗"}`);
  }

  console.log("\n" + "─".repeat(70));
  console.log(allPassed ? "\n✅ All accounts verified successfully.\n" : "\n❌ Some accounts failed verification — re-run seed.\n");

  // Print JSON summary for report generation
  console.log("\n── JSON Summary ──");
  console.log(JSON.stringify(results, null, 2));

  return allPassed;
}

main()
  .then((ok) => process.exit(ok ? 0 : 1))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
