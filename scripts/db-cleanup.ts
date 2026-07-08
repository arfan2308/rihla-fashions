/**
 * Development Database Cleanup Script
 * ------------------------------------
 * Truncates all application data tables while preserving users and roles.
 * Generates docs/database-cleanup-report.md on completion.
 *
 * Usage: npx tsx scripts/db-cleanup.ts
 */

import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

const TABLES_TO_CLEAR = [
  "audit_logs",
  "contact_submissions",
  "email_log",
  "seo_redirects",
  "cms_pages",
  "banners",
  "order_items",
  "coupon_usage",
  "orders",
  "wishlists",
  "cart_items",
  "carts",
  "reviews",
  "product_images",
  "product_variants",
  "products",
  "categories",
] as const;

const PRESERVED_TABLES = ["roles", "users"] as const;

type TableName = (typeof TABLES_TO_CLEAR)[number] | (typeof PRESERVED_TABLES)[number];

interface TableResult {
  table: TableName | string;
  before: number;
  after: number;
  status: "cleared" | "preserved" | "error";
  error?: string;
}

async function countRows(table: string): Promise<number> {
  const rows = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
    `SELECT COUNT(*) AS count FROM "${table}"`
  );
  return Number(rows[0].count);
}

async function main() {
  const startedAt = new Date();
  console.log("══════════════════════════════════════════════════════");
  console.log("  ETHNIQO — Development Database Cleanup");
  console.log("══════════════════════════════════════════════════════");
  console.log(`  Started: ${startedAt.toISOString()}\n`);

  const results: TableResult[] = [];

  // ── Step 1: Record before-counts ────────────────────────────────────
  console.log("📊  Recording pre-cleanup row counts…");
  const allTables: string[] = [...PRESERVED_TABLES, ...TABLES_TO_CLEAR];
  const beforeCounts: Record<string, number> = {};

  for (const table of allTables) {
    try {
      beforeCounts[table] = await countRows(table);
    } catch {
      beforeCounts[table] = -1;
    }
  }

  // ── Step 2: Truncate in one statement (CASCADE handles FK deps) ──────
  console.log("🧹  Truncating application data tables…");
  try {
    await prisma.$executeRawUnsafe(`
      TRUNCATE TABLE
        "audit_logs",
        "contact_submissions",
        "email_log",
        "seo_redirects",
        "cms_pages",
        "banners",
        "order_items",
        "coupon_usage",
        "orders",
        "wishlists",
        "cart_items",
        "carts",
        "reviews",
        "product_images",
        "product_variants",
        "products",
        "categories"
      RESTART IDENTITY CASCADE
    `);
    console.log("  ✅  TRUNCATE completed.\n");
  } catch (err) {
    console.error("  ❌  TRUNCATE failed:", err);
    process.exit(1);
  }

  // ── Step 3: Record after-counts & build results ──────────────────────
  for (const table of allTables) {
    try {
      const after = await countRows(table);
      const before = beforeCounts[table];
      const isPreserved = (PRESERVED_TABLES as readonly string[]).includes(table);
      results.push({
        table,
        before,
        after,
        status: isPreserved ? "preserved" : "cleared",
      });
    } catch (err) {
      results.push({
        table,
        before: beforeCounts[table] ?? -1,
        after: -1,
        status: "error",
        error: String(err),
      });
    }
  }

  // ── Step 4: Console output ────────────────────────────────────────────
  console.log("══════════════════════════════════════════════════════");
  console.log("  PRESERVED TABLES (must still have data)");
  console.log("══════════════════════════════════════════════════════");
  for (const r of results.filter((r) => r.status === "preserved")) {
    const ok = r.after > 0;
    console.log(
      `  ${ok ? "✅" : "❌"} ${r.table.padEnd(25)} before=${r.before}  after=${r.after}${!ok ? "  ← UNEXPECTED EMPTY" : ""}`
    );
  }

  console.log("\n══════════════════════════════════════════════════════");
  console.log("  CLEARED TABLES (must be 0 rows)");
  console.log("══════════════════════════════════════════════════════");
  for (const r of results.filter((r) => r.status !== "preserved")) {
    const ok = r.status === "cleared" && r.after === 0;
    const icon = r.status === "error" ? "❌" : ok ? "✅" : "⚠️ ";
    console.log(
      `  ${icon} ${r.table.padEnd(25)} before=${r.before}  after=${r.after}${r.error ? `  ERROR: ${r.error}` : ""}`
    );
  }

  const allClearedOk = results
    .filter((r) => r.status === "cleared")
    .every((r) => r.after === 0);
  const allPreservedOk = results
    .filter((r) => r.status === "preserved")
    .every((r) => r.after > 0);

  console.log("\n══════════════════════════════════════════════════════");
  console.log(`  Users preserved :  ${allPreservedOk ? "✅ YES" : "❌ NO"}`);
  console.log(`  Tables cleared  :  ${allClearedOk ? "✅ YES" : "❌ NO — some rows remain"}`);
  console.log("══════════════════════════════════════════════════════\n");

  // ── Step 5: Generate Markdown report ─────────────────────────────────
  const completedAt = new Date();
  const docsDir = path.join(process.cwd(), "docs");
  if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

  const reportPath = path.join(docsDir, "database-cleanup-report.md");

  const preservedRows = results.filter((r) => r.status === "preserved");
  const clearedRows = results.filter((r) => r.status !== "preserved");

  const tableRow = (r: TableResult) => {
    const statusIcon =
      r.status === "preserved"
        ? r.after > 0
          ? "✅ preserved"
          : "❌ empty!"
        : r.status === "error"
        ? `❌ error`
        : r.after === 0
        ? "✅ cleared"
        : "⚠️ rows remain";
    return `| \`${r.table}\` | ${r.before < 0 ? "—" : r.before} | ${r.after < 0 ? "—" : r.after} | ${statusIcon} |`;
  };

  const report = `# Database Cleanup Report

**Environment:** Development  
**Started:** ${startedAt.toISOString()}  
**Completed:** ${completedAt.toISOString()}  
**Duration:** ${completedAt.getTime() - startedAt.getTime()} ms

## Summary

| Check | Result |
|---|---|
| Schema intact | ✅ No migrations run |
| Tables deleted | ✅ No tables dropped |
| Users preserved | ${allPreservedOk ? "✅ Yes" : "❌ No"} |
| Roles preserved | ${preservedRows.find((r) => r.table === "roles")?.after ?? 0 > 0 ? "✅ Yes" : "❌ No"} |
| All target tables empty | ${allClearedOk ? "✅ Yes" : "❌ No"} |

## Preserved Tables

| Table | Rows Before | Rows After | Status |
|---|---|---|---|
${preservedRows.map(tableRow).join("\n")}

## Cleared Tables

| Table | Rows Before | Rows After | Status |
|---|---|---|---|
${clearedRows.map(tableRow).join("\n")}

## Method

\`\`\`sql
TRUNCATE TABLE
  "audit_logs", "contact_submissions", "email_log", "seo_redirects",
  "cms_pages", "banners", "order_items", "coupon_usage", "orders",
  "wishlists", "cart_items", "carts", "reviews", "product_images",
  "product_variants", "products", "categories"
RESTART IDENTITY CASCADE;
\`\`\`

- **RESTART IDENTITY** — resets any sequences on these tables (no-op for cuid-keyed tables).  
- **CASCADE** — automatically propagates truncation to any referencing tables not explicitly listed.  
- Tables **users** and **roles** were **not** included in the TRUNCATE statement and were not affected.

## Notes

- \`addresses\` and \`settings\` were intentionally left untouched (not in scope).
- No schema changes, no migrations, no table drops were performed.
- Re-seed with: \`npx prisma db seed\`
`;

  fs.writeFileSync(reportPath, report, "utf-8");
  console.log(`📄  Report saved → docs/database-cleanup-report.md`);
  console.log(`\n✅  Cleanup complete.\n`);
}

main()
  .catch((e) => {
    console.error("❌ Cleanup failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
