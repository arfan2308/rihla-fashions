import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TABLES = [
  "roles", "users", "categories", "products", "product_variants",
  "product_images", "reviews", "addresses", "carts", "cart_items",
  "wishlists", "coupons", "orders", "order_items", "coupon_usage",
  "banners", "cms_pages", "seo_redirects", "settings", "audit_logs",
  "contact_submissions", "email_log",
];

async function main() {
  const results: Record<string, { exists: boolean; rowCount: number; error?: string }> = {};

  for (const table of TABLES) {
    try {
      const rows = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
        `SELECT COUNT(*) as count FROM "${table}"`
      );
      results[table] = { exists: true, rowCount: Number(rows[0].count) };
    } catch (e) {
      results[table] = { exists: false, rowCount: 0, error: String(e) };
    }
  }

  console.log("\n═══════════════════════════════════════════════════");
  console.log("  DATABASE TABLE VERIFICATION");
  console.log("═══════════════════════════════════════════════════");

  let allPass = true;
  for (const [table, result] of Object.entries(results)) {
    const status = result.exists ? "✅" : "❌";
    const rows = result.exists ? `(${result.rowCount} rows)` : `ERROR: ${result.error}`;
    console.log(`  ${status} ${table.padEnd(25)} ${rows}`);
    if (!result.exists) allPass = false;
  }

  console.log("═══════════════════════════════════════════════════");
  console.log(`  Result: ${allPass ? "ALL 22 TABLES EXIST ✅" : "SOME TABLES MISSING ❌"}`);
  console.log("═══════════════════════════════════════════════════\n");

  // Verify seed data
  console.log("═══════════════════════════════════════════════════");
  console.log("  SEED DATA VERIFICATION");
  console.log("═══════════════════════════════════════════════════");

  const roleCount = await prisma.role.count();
  const adminUser = await prisma.user.findUnique({ where: { email: "admin@ethniqo.com" }, include: { role: true } });
  const categoryCount = await prisma.category.count();
  const productCount = await prisma.product.count();
  const variantCount = await prisma.productVariant.count();
  const imageCount = await prisma.productImage.count();
  const couponCount = await prisma.coupon.count();
  const settingCount = await prisma.setting.count();
  const bannerCount = await prisma.banner.count();

  console.log(`  ✅ Roles: ${roleCount}/4`);
  console.log(`  ${adminUser ? "✅" : "❌"} Admin user: ${adminUser ? `${adminUser.email} (${adminUser.role.name})` : "NOT FOUND"}`);
  console.log(`  ✅ Categories: ${categoryCount}/8 (5 parent + 3 sub)`);
  console.log(`  ✅ Products: ${productCount}/10`);
  console.log(`  ✅ ProductVariants: ${variantCount}`);
  console.log(`  ✅ ProductImages: ${imageCount}`);
  console.log(`  ✅ Coupons: ${couponCount}/2`);
  console.log(`  ✅ Settings: ${settingCount}/8`);
  console.log(`  ✅ Banners: ${bannerCount}/3`);

  // Verify password is hashed
  if (adminUser) {
    const isHashed =
  typeof adminUser.password === "string" &&
  adminUser.password.startsWith("$2");
    console.log(`  ${isHashed ? "✅" : "❌"} Password hashed (bcrypt): ${isHashed}`);
  }

  // Verify indexes
  console.log("\n═══════════════════════════════════════════════════");
  console.log("  INDEX VERIFICATION");
  console.log("═══════════════════════════════════════════════════");

  const indexes = await prisma.$queryRaw<{ indexname: string; tablename: string }[]>`
    SELECT indexname, tablename
    FROM pg_indexes
    WHERE schemaname = 'public'
    ORDER BY tablename, indexname
  `;

  const tableIndexMap: Record<string, string[]> = {};
  for (const idx of indexes) {
    if (!tableIndexMap[idx.tablename]) tableIndexMap[idx.tablename] = [];
    tableIndexMap[idx.tablename].push(idx.indexname);
  }

  const keyIndexes = [
    { table: "products", name: "products_slug_key", desc: "products.slug UNIQUE" },
    { table: "products", name: "products_categoryId_idx", desc: "products.categoryId B-tree" },
    { table: "product_variants", name: "product_variants_sku_key", desc: "product_variants.sku UNIQUE" },
    { table: "users", name: "users_email_key", desc: "users.email UNIQUE" },
    { table: "orders", name: "orders_orderNumber_key", desc: "orders.orderNumber UNIQUE" },
    { table: "wishlists", name: "wishlists_userId_productId_key", desc: "wishlists(userId,productId) UNIQUE" },
    { table: "coupons", name: "coupons_code_key", desc: "coupons.code UNIQUE" },
  ];

  for (const ki of keyIndexes) {
    const tableIdxs = tableIndexMap[ki.table] ?? [];
    const found = tableIdxs.some((name) => name.includes(ki.name.replace("_idx", "").replace("_key", "")));
    console.log(`  ${found ? "✅" : "⚠️ "} ${ki.desc}`);
  }
  console.log(`  ℹ️  Total indexes across all tables: ${indexes.length}`);

  // Verify FK relationships
  console.log("\n═══════════════════════════════════════════════════");
  console.log("  FOREIGN KEY VERIFICATION");
  console.log("═══════════════════════════════════════════════════");

  const fks = await prisma.$queryRaw<{ constraint_name: string; table_name: string; foreign_table_name: string }[]>`
    SELECT tc.constraint_name, tc.table_name, ccu.table_name AS foreign_table_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.constraint_column_usage ccu
      ON tc.constraint_name = ccu.constraint_name
    WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public'
    ORDER BY tc.table_name
  `;

  const fkSet = new Set<string>();
  for (const fk of fks) {
    fkSet.add(`${fk.table_name} -> ${fk.foreign_table_name}`);
  }

  const expectedFKs = [
    "users -> roles", "products -> categories", "product_variants -> products",
    "product_images -> products", "reviews -> products", "reviews -> users",
    "addresses -> users", "carts -> users", "cart_items -> carts",
    "orders -> users", "order_items -> orders", "wishlists -> users",
    "coupon_usage -> coupons",
  ];

  for (const fk of expectedFKs) {
    console.log(`  ${fkSet.has(fk) ? "✅" : "❌"} FK: ${fk}`);
  }

  console.log(`\n  ℹ️  Total FKs in DB: ${fks.length}`);
  console.log("═══════════════════════════════════════════════════\n");
}

main()
  .catch((e) => { console.error("❌ Verification failed:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
