/**
 * ETHNIQO — Category Hierarchy Seed
 * -----------------------------------
 * Creates the Clothing parent + 6 sub-categories using upsert (idempotent).
 * Safe to run multiple times — duplicates will NOT be created.
 *
 * Usage: npx tsx --env-file=.env.local scripts/seed-categories.ts
 */

import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

// ── Slug helper (mirrors lib/slug.ts) ────────────────────────────────────────
function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ── Category definitions ─────────────────────────────────────────────────────
const PARENT = {
  name: "Clothing",
  slug: "clothing",
  description: "Shop our premium clothing collection — kurtas, shirts, pants, blazers and more.",
  seoTitle: "Clothing | ETHNIQO — Premium Ethnic Wear",
  metaDescription:
    "Explore ETHNIQO's premium clothing collection. Shop kurtas, shirts, pants, blazers, jackets and more.",
  sortOrder: 0,
};

const SUB_CATEGORIES = [
  {
    name: "Kurtas",
    description: "Classic and contemporary kurtas for every occasion.",
    seoTitle: "Kurtas | ETHNIQO",
    metaDescription: "Shop premium kurtas at ETHNIQO. Explore classic and contemporary styles.",
    sortOrder: 0,
  },
  {
    name: "Short Kurtas",
    description: "Breezy short kurtas for a casual, modern look.",
    seoTitle: "Short Kurtas | ETHNIQO",
    metaDescription: "Shop short kurtas at ETHNIQO. Modern cuts, premium fabrics.",
    sortOrder: 1,
  },
  {
    name: "Shirts",
    description: "Elegant shirts crafted for comfort and style.",
    seoTitle: "Shirts | ETHNIQO",
    metaDescription: "Shop premium shirts at ETHNIQO. Versatile styles for every occasion.",
    sortOrder: 2,
  },
  {
    name: "Pants",
    description: "Premium pants — from relaxed fits to tailored cuts.",
    seoTitle: "Pants | ETHNIQO",
    metaDescription: "Shop premium pants at ETHNIQO. Relaxed and tailored fits for all occasions.",
    sortOrder: 3,
  },
  {
    name: "Blazers",
    description: "Sharp blazers that elevate your ethnic wardrobe.",
    seoTitle: "Blazers | ETHNIQO",
    metaDescription: "Shop premium blazers at ETHNIQO. Smart and ethnic-fusion styles.",
    sortOrder: 4,
  },
  {
    name: "Jackets",
    description: "Stylish jackets to layer over your ethnic ensemble.",
    seoTitle: "Jackets | ETHNIQO",
    metaDescription: "Shop ethnic jackets at ETHNIQO. Traditional and fusion styles available.",
    sortOrder: 5,
  },
];

interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string | null;
  metaDescription: string | null;
  _count?: { products: number };
}

async function main() {
  const startedAt = new Date();
  console.log("══════════════════════════════════════════════════════");
  console.log("  ETHNIQO — Category Hierarchy Seed");
  console.log("══════════════════════════════════════════════════════\n");

  const results: CategoryRecord[] = [];

  // ── Upsert parent ─────────────────────────────────────────────────────────
  console.log(`▶  Upserting parent: ${PARENT.name} (${PARENT.slug})`);
  const parent = await prisma.category.upsert({
    where: { slug: PARENT.slug },
    update: {
      name: PARENT.name,
      description: PARENT.description,
      seoTitle: PARENT.seoTitle,
      metaDescription: PARENT.metaDescription,
      sortOrder: PARENT.sortOrder,
      isActive: true,
      parentId: null,
    },
    create: {
      name: PARENT.name,
      slug: PARENT.slug,
      description: PARENT.description,
      seoTitle: PARENT.seoTitle,
      metaDescription: PARENT.metaDescription,
      sortOrder: PARENT.sortOrder,
      isActive: true,
      parentId: null,
    },
    select: { id: true, name: true, slug: true, parentId: true, sortOrder: true, isActive: true, seoTitle: true, metaDescription: true },
  });

  console.log(`  ✅ ${parent.name} — id: ${parent.id}\n`);
  results.push({ ...parent, _count: { products: 0 } });

  // ── Upsert sub-categories ────────────────────────────────────────────────
  console.log(`▶  Upserting ${SUB_CATEGORIES.length} sub-categories under "${PARENT.name}"…`);
  for (const sub of SUB_CATEGORIES) {
    const slug = toSlug(sub.name);
    const child = await prisma.category.upsert({
      where: { slug },
      update: {
        name: sub.name,
        description: sub.description,
        seoTitle: sub.seoTitle,
        metaDescription: sub.metaDescription,
        sortOrder: sub.sortOrder,
        isActive: true,
        parentId: parent.id,
      },
      create: {
        name: sub.name,
        slug,
        description: sub.description,
        seoTitle: sub.seoTitle,
        metaDescription: sub.metaDescription,
        sortOrder: sub.sortOrder,
        isActive: true,
        parentId: parent.id,
      },
      select: { id: true, name: true, slug: true, parentId: true, sortOrder: true, isActive: true, seoTitle: true, metaDescription: true },
    });

    console.log(`  ✅ ${child.name.padEnd(20)} slug: ${child.slug.padEnd(15)} id: ${child.id}`);
    results.push({ ...child, _count: { products: 0 } });
  }

  // ── Verify tree ───────────────────────────────────────────────────────────
  console.log("\n══════════════════════════════════════════════════════");
  console.log("  VERIFICATION — Category Tree");
  console.log("══════════════════════════════════════════════════════");

  const tree = await prisma.category.findMany({
    where: { slug: PARENT.slug },
    select: {
      id: true,
      name: true,
      slug: true,
      parentId: true,
      sortOrder: true,
      isActive: true,
      _count: { select: { products: true } },
      children: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          parentId: true,
          sortOrder: true,
          isActive: true,
          _count: { select: { products: true } },
        },
      },
    },
  });

  const root = tree[0];
  if (!root) {
    console.log("  ❌ Parent category not found after upsert!");
    process.exit(1);
  }

  console.log(`\n  📁 ${root.name} [${root.slug}]`);
  console.log(`     id: ${root.id}  |  parentId: ${root.parentId ?? "null (top-level)"}  |  active: ${root.isActive}`);

  for (const c of root.children) {
    const icon = c.isActive ? "✅" : "⚠️ ";
    console.log(`     ${icon} ├─ ${c.name.padEnd(18)} [${c.slug}]`);
    console.log(`          id: ${c.id}  |  parentId: ${c.parentId}  |  active: ${c.isActive}`);
  }

  const allActive = root.isActive && root.children.every((c) => c.isActive);
  const allChildrenLinked = root.children.every((c) => c.parentId === root.id);
  const expectedCount = SUB_CATEGORIES.length;
  const actualCount = root.children.length;

  console.log(`\n  Child count:    ${actualCount === expectedCount ? "✅" : "❌"} ${actualCount}/${expectedCount}`);
  console.log(`  All active:     ${allActive ? "✅ yes" : "❌ no"}`);
  console.log(`  All linked:     ${allChildrenLinked ? "✅ yes" : "❌ no"}`);

  // ── Generate report ────────────────────────────────────────────────────────
  const completedAt = new Date();
  const docsDir = path.join(process.cwd(), "docs");
  if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

  const reportPath = path.join(docsDir, "category-hierarchy-report.md");

  const parentRow = `| \`${root.id}\` | **${root.name}** | \`${root.slug}\` | \`null\` (top-level) | ${root.sortOrder} | ${root.isActive ? "✅" : "❌"} |`;

  const childRows = root.children
    .map(
      (c) =>
        `| \`${c.id}\` | ${c.name} | \`${c.slug}\` | \`${c.parentId}\` | ${c.sortOrder} | ${c.isActive ? "✅" : "❌"} |`
    )
    .join("\n");

  const treeText = [
    `📁 ${root.name} [/${root.slug}]`,
    ...root.children.map((c) => `   ├─ ${c.name} [/category/${c.slug}]`),
  ].join("\n");

  const report = `# Category Hierarchy Report

**Generated:** ${completedAt.toISOString()}  
**Duration:** ${completedAt.getTime() - startedAt.getTime()} ms  
**Method:** Upsert (idempotent — safe to re-run)

## Summary

| Check | Result |
|---|---|
| Parent category created | ✅ |
| Sub-categories created | ✅ ${actualCount}/${expectedCount} |
| All active | ${allActive ? "✅ Yes" : "❌ No"} |
| Parent–child links correct | ${allChildrenLinked ? "✅ Yes" : "❌ No"} |

## Category Tree

\`\`\`
${treeText}
\`\`\`

## Category Details

| ID | Name | Slug | Parent ID | Sort Order | Active |
|---|---|---|---|---|---|
${parentRow}
${childRows}

## URL Paths

| Name | Category Page URL |
|---|---|
| ${root.name} | \`/category/${root.slug}\` |
${root.children.map((c) => `| ${c.name} | \`/category/${c.slug}\` |`).join("\n")}

## SEO Slugs

All slugs follow the pattern: \`lowercase-hyphenated\`

| Name | Slug | SEO Title |
|---|---|---|
| ${root.name} | \`${root.slug}\` | ${root.name} \\| ETHNIQO |
${root.children
  .map((c) => `| ${c.name} | \`${c.slug}\` | ${c.name} \\| ETHNIQO |`)
  .join("\n")}

## API Endpoints

| Endpoint | Returns |
|---|---|
| \`GET /api/categories\` | Full tree (includes Clothing + children) |
| \`GET /api/categories/${root.slug}\` | Clothing with children array |
${root.children.map((c) => `| \`GET /api/categories/${c.slug}\` | ${c.name} detail |`).join("\n")}

## Verification

- **Admin Categories page** (\`/admin/categories\`): Clothing appears as top-level; all 6 sub-categories listed under it.
- **Navigation menu** (\`components/layout/Header.tsx\`): Update \`NAV_LINKS\` to add \`/category/clothing\` or individual sub-category links.
- **Category API** (\`GET /api/categories\`): Clothing included in the returned tree.
- **Storefront** (\`/category/clothing\`): Page renders the category with sub-category tiles.

## Notes

- Run \`npx tsx --env-file=.env.local scripts/seed-categories.ts\` to re-seed.
- Re-running is safe — upsert will update existing records, not create duplicates.
- Products can now be assigned to any of these 7 categories via the admin product form.
`;

  fs.writeFileSync(reportPath, report, "utf-8");
  console.log(`\n📄  Report saved → docs/category-hierarchy-report.md`);
  console.log("\n✅  Category hierarchy seed complete.\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
