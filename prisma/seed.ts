import { PrismaClient, RoleName, ProductStatus, BannerType, CouponType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // ─── 1. Roles ────────────────────────────────────────────────────────────

  const roleNames: RoleName[] = ["CUSTOMER", "ADMIN", "MANAGER", "VIEWER"];
  const roles: Record<RoleName, { id: string }> = {} as Record<RoleName, { id: string }>;

  for (const name of roleNames) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    roles[name] = role;
    console.log(`  ✓ Role: ${name}`);
  }

  // ─── 2. Admin User (production) ───────────────────────────────────────────

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error("SEED_ADMIN_PASSWORD environment variable is required");
  }

  const hashedEnvPassword = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@ethniqo.com" },
    update: {},
    create: {
      email: "admin@ethniqo.com",
      name: "ETHNIQO Admin",
      password: hashedEnvPassword,
      roleId: roles.ADMIN.id,
      isActive: true,
    },
  });
  console.log(`  ✓ Production admin: ${adminUser.email}`);

  // ─── 2b. Default Test Accounts (all 4 roles) ─────────────────────────────

  const defaultAccounts: {
    email: string;
    name: string;
    password: string;
    role: RoleName;
  }[] = [
    { email: "admin@gmail.com",    name: "Test Admin",    password: "admin@123",    role: "ADMIN" },
    { email: "manager@gmail.com",  name: "Test Manager",  password: "manager@123",  role: "MANAGER" },
    { email: "viewer@gmail.com",   name: "Test Viewer",   password: "viewer@123",   role: "VIEWER" },
    { email: "customer@gmail.com", name: "Test Customer", password: "customer@123", role: "CUSTOMER" },
  ];

  for (const account of defaultAccounts) {
    const hashed = await bcrypt.hash(account.password, 12);
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: {
        email: account.email,
        name: account.name,
        password: hashed,
        roleId: roles[account.role].id,
        isActive: true,
      },
    });
    console.log(`  ✓ ${account.role.padEnd(8)} test account: ${user.email}`);
  }

  // ─── 3. Categories (5 parent + 3 sub) ───────────────────────────────────

  const ethnicWear = await prisma.category.upsert({
    where: { slug: "ethnic-wear" },
    update: {},
    create: {
      name: "Ethnic Wear",
      slug: "ethnic-wear",
      description: "Traditional Indian ethnic wear for women",
      sortOrder: 1,
      isActive: true,
      seoTitle: "Ethnic Wear for Women | ETHNIQO",
      metaDescription: "Shop premium ethnic wear — sarees, kurtis, lehengas and more.",
    },
  });

  const westernWear = await prisma.category.upsert({
    where: { slug: "western-wear" },
    update: {},
    create: {
      name: "Western Wear",
      slug: "western-wear",
      description: "Contemporary western fashion for women",
      sortOrder: 2,
      isActive: true,
    },
  });

  const accessories = await prisma.category.upsert({
    where: { slug: "accessories" },
    update: {},
    create: {
      name: "Accessories",
      slug: "accessories",
      description: "Bags, belts, scarves and more",
      sortOrder: 3,
      isActive: true,
    },
  });

  const footwear = await prisma.category.upsert({
    where: { slug: "footwear" },
    update: {},
    create: {
      name: "Footwear",
      slug: "footwear",
      description: "Ethnic and casual footwear",
      sortOrder: 4,
      isActive: true,
    },
  });

  const jewelry = await prisma.category.upsert({
    where: { slug: "jewelry" },
    update: {},
    create: {
      name: "Jewelry",
      slug: "jewelry",
      description: "Traditional and contemporary jewelry",
      sortOrder: 5,
      isActive: true,
    },
  });

  console.log(`  ✓ 5 parent categories created`);

  // Subcategories
  const sarees = await prisma.category.upsert({
    where: { slug: "sarees" },
    update: {},
    create: {
      name: "Sarees",
      slug: "sarees",
      description: "Silk, cotton, chiffon and designer sarees",
      parentId: ethnicWear.id,
      sortOrder: 1,
      isActive: true,
      seoTitle: "Buy Sarees Online | ETHNIQO",
      metaDescription: "Shop premium sarees — Banarasi, Kanjeevaram, cotton and more.",
    },
  });

  const kurtis = await prisma.category.upsert({
    where: { slug: "kurtis" },
    update: {},
    create: {
      name: "Kurtis",
      slug: "kurtis",
      description: "Anarkali, straight, A-line and more kurtis",
      parentId: ethnicWear.id,
      sortOrder: 2,
      isActive: true,
    },
  });

  const bags = await prisma.category.upsert({
    where: { slug: "bags" },
    update: {},
    create: {
      name: "Bags",
      slug: "bags",
      description: "Handbags, totes, clutches and more",
      parentId: accessories.id,
      sortOrder: 1,
      isActive: true,
    },
  });

  console.log(`  ✓ 3 subcategories created`);

  // ─── 4. Products (10 with variants + images) ─────────────────────────────

  type ProductSeed = {
    name: string;
    slug: string;
    description: string;
    categoryId: string;
    price: number;
    salePrice?: number;
    status: ProductStatus;
    isFeatured: boolean;
    isNewArrival: boolean;
    isBestSeller: boolean;
    tags: string[];
    variants: {
      sku: string;
      attributes: Record<string, string>;
      price?: number;
      stockQuantity: number;
    }[];
    images: { url: string; publicId: string; alt: string; isPrimary: boolean }[];
  };

  const productsData: ProductSeed[] = [
    {
      name: "Banarasi Silk Saree",
      slug: "banarasi-silk-saree",
      description: "Exquisite Banarasi silk saree with zari work, perfect for weddings and festivals.",
      categoryId: sarees.id,
      price: 4999,
      salePrice: 3999,
      status: "ACTIVE",
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      tags: ["saree", "silk", "banarasi", "wedding"],
      variants: [
        { sku: "BSS-RED-001", attributes: { color: "Red" }, stockQuantity: 15 },
        { sku: "BSS-GOLD-001", attributes: { color: "Gold" }, stockQuantity: 10 },
        { sku: "BSS-GREEN-001", attributes: { color: "Green" }, stockQuantity: 8 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/sarees/banarasi-silk-1.jpg", publicId: "ethniqo/sarees/banarasi-silk-1", alt: "Banarasi Silk Saree - Red", isPrimary: true },
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/sarees/banarasi-silk-2.jpg", publicId: "ethniqo/sarees/banarasi-silk-2", alt: "Banarasi Silk Saree detail", isPrimary: false },
      ],
    },
    {
      name: "Cotton Printed Saree",
      slug: "cotton-printed-saree",
      description: "Comfortable cotton saree with vibrant prints, ideal for daily wear.",
      categoryId: sarees.id,
      price: 1299,
      status: "ACTIVE",
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      tags: ["saree", "cotton", "printed", "casual"],
      variants: [
        { sku: "CPS-BLUE-001", attributes: { color: "Blue" }, stockQuantity: 25 },
        { sku: "CPS-PINK-001", attributes: { color: "Pink" }, stockQuantity: 20 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/sarees/cotton-printed-1.jpg", publicId: "ethniqo/sarees/cotton-printed-1", alt: "Cotton Printed Saree", isPrimary: true },
      ],
    },
    {
      name: "Anarkali Kurti",
      slug: "anarkali-kurti",
      description: "Flared Anarkali kurti with intricate embroidery, a timeless classic.",
      categoryId: kurtis.id,
      price: 1899,
      salePrice: 1499,
      status: "ACTIVE",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      tags: ["kurti", "anarkali", "embroidery", "ethnic"],
      variants: [
        { sku: "AK-S-PEACH", attributes: { size: "S", color: "Peach" }, stockQuantity: 12 },
        { sku: "AK-M-PEACH", attributes: { size: "M", color: "Peach" }, stockQuantity: 18 },
        { sku: "AK-L-PEACH", attributes: { size: "L", color: "Peach" }, stockQuantity: 15 },
        { sku: "AK-XL-PEACH", attributes: { size: "XL", color: "Peach" }, stockQuantity: 10 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/kurtis/anarkali-1.jpg", publicId: "ethniqo/kurtis/anarkali-1", alt: "Anarkali Kurti", isPrimary: true },
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/kurtis/anarkali-2.jpg", publicId: "ethniqo/kurtis/anarkali-2", alt: "Anarkali Kurti back view", isPrimary: false },
      ],
    },
    {
      name: "Straight Kurti",
      slug: "straight-kurti",
      description: "Versatile straight-cut kurti in pure cotton, perfect for office and casual wear.",
      categoryId: kurtis.id,
      price: 999,
      status: "ACTIVE",
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: true,
      tags: ["kurti", "straight", "cotton", "office"],
      variants: [
        { sku: "SK-S-WHITE", attributes: { size: "S", color: "White" }, stockQuantity: 20 },
        { sku: "SK-M-WHITE", attributes: { size: "M", color: "White" }, stockQuantity: 25 },
        { sku: "SK-L-WHITE", attributes: { size: "L", color: "White" }, stockQuantity: 22 },
        { sku: "SK-S-NAVY", attributes: { size: "S", color: "Navy Blue" }, stockQuantity: 15 },
        { sku: "SK-M-NAVY", attributes: { size: "M", color: "Navy Blue" }, stockQuantity: 18 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/kurtis/straight-1.jpg", publicId: "ethniqo/kurtis/straight-1", alt: "Straight Kurti White", isPrimary: true },
      ],
    },
    {
      name: "Embroidered Lehenga Choli",
      slug: "embroidered-lehenga-choli",
      description: "Stunning embroidered lehenga choli set for weddings and festive occasions.",
      categoryId: ethnicWear.id,
      price: 8999,
      salePrice: 6999,
      status: "ACTIVE",
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      tags: ["lehenga", "bridal", "wedding", "embroidery"],
      variants: [
        { sku: "ELC-S-MAROON", attributes: { size: "S", color: "Maroon" }, stockQuantity: 5 },
        { sku: "ELC-M-MAROON", attributes: { size: "M", color: "Maroon" }, stockQuantity: 8 },
        { sku: "ELC-L-MAROON", attributes: { size: "L", color: "Maroon" }, stockQuantity: 6 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/lehenga/embroidered-1.jpg", publicId: "ethniqo/lehenga/embroidered-1", alt: "Embroidered Lehenga Choli", isPrimary: true },
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/lehenga/embroidered-2.jpg", publicId: "ethniqo/lehenga/embroidered-2", alt: "Lehenga Choli detail", isPrimary: false },
      ],
    },
    {
      name: "Chanderi Dupatta",
      slug: "chanderi-dupatta",
      description: "Lightweight Chanderi dupatta with delicate golden border.",
      categoryId: ethnicWear.id,
      price: 599,
      status: "ACTIVE",
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      tags: ["dupatta", "chanderi", "accessories"],
      variants: [
        { sku: "CD-IVORY", attributes: { color: "Ivory" }, stockQuantity: 30 },
        { sku: "CD-MINT", attributes: { color: "Mint Green" }, stockQuantity: 25 },
        { sku: "CD-ROSE", attributes: { color: "Rose Pink" }, stockQuantity: 20 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/dupatta/chanderi-1.jpg", publicId: "ethniqo/dupatta/chanderi-1", alt: "Chanderi Dupatta", isPrimary: true },
      ],
    },
    {
      name: "Leather Tote Bag",
      slug: "leather-tote-bag",
      description: "Premium leather tote bag with ethnic embossed pattern, ideal for everyday use.",
      categoryId: bags.id,
      price: 2499,
      salePrice: 1999,
      status: "ACTIVE",
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      tags: ["bag", "leather", "tote", "everyday"],
      variants: [
        { sku: "LTB-TAN", attributes: { color: "Tan" }, stockQuantity: 12 },
        { sku: "LTB-BROWN", attributes: { color: "Brown" }, stockQuantity: 10 },
        { sku: "LTB-BLACK", attributes: { color: "Black" }, stockQuantity: 15 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/bags/leather-tote-1.jpg", publicId: "ethniqo/bags/leather-tote-1", alt: "Leather Tote Bag", isPrimary: true },
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/bags/leather-tote-2.jpg", publicId: "ethniqo/bags/leather-tote-2", alt: "Leather Tote Bag open view", isPrimary: false },
      ],
    },
    {
      name: "Jute Handbag",
      slug: "jute-handbag",
      description: "Eco-friendly jute handbag with block print design and cotton lining.",
      categoryId: bags.id,
      price: 799,
      status: "ACTIVE",
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      tags: ["bag", "jute", "eco-friendly", "handmade"],
      variants: [
        { sku: "JHB-NATURAL", attributes: { color: "Natural" }, stockQuantity: 40 },
        { sku: "JHB-INDIGO", attributes: { color: "Indigo" }, stockQuantity: 30 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/bags/jute-1.jpg", publicId: "ethniqo/bags/jute-1", alt: "Jute Handbag", isPrimary: true },
      ],
    },
    {
      name: "Oxidized Earrings",
      slug: "oxidized-earrings",
      description: "Handcrafted oxidized silver earrings with intricate tribal design.",
      categoryId: jewelry.id,
      price: 449,
      status: "ACTIVE",
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: true,
      tags: ["earrings", "oxidized", "silver", "tribal", "handmade"],
      variants: [
        { sku: "OE-SILVER", attributes: { material: "Oxidized Silver" }, stockQuantity: 50 },
        { sku: "OE-GOLD", attributes: { material: "Oxidized Gold" }, stockQuantity: 35 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/jewelry/oxidized-earrings-1.jpg", publicId: "ethniqo/jewelry/oxidized-earrings-1", alt: "Oxidized Earrings", isPrimary: true },
      ],
    },
    {
      name: "Kundan Necklace Set",
      slug: "kundan-necklace-set",
      description: "Traditional Kundan necklace set with earrings, perfect for bridal and festive wear.",
      categoryId: jewelry.id,
      price: 3499,
      salePrice: 2799,
      status: "ACTIVE",
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      tags: ["necklace", "kundan", "bridal", "set", "gold"],
      variants: [
        { sku: "KNS-GOLD-RED", attributes: { color: "Gold with Red stones" }, stockQuantity: 8 },
        { sku: "KNS-GOLD-GREEN", attributes: { color: "Gold with Green stones" }, stockQuantity: 6 },
      ],
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/jewelry/kundan-necklace-1.jpg", publicId: "ethniqo/jewelry/kundan-necklace-1", alt: "Kundan Necklace Set", isPrimary: true },
        { url: "https://res.cloudinary.com/demo/image/upload/ethniqo/jewelry/kundan-necklace-2.jpg", publicId: "ethniqo/jewelry/kundan-necklace-2", alt: "Kundan Necklace Set detail", isPrimary: false },
      ],
    },
  ];

  for (const productData of productsData) {
    const { variants, images, ...productFields } = productData;

    const product = await prisma.product.upsert({
      where: { slug: productFields.slug },
      update: {},
      create: productFields,
    });

    // Create variants (skip if SKU already exists)
    for (const variant of variants) {
      await prisma.productVariant.upsert({
        where: { sku: variant.sku },
        update: {},
        create: { productId: product.id, ...variant },
      });
    }

    // Create images (check by publicId)
    for (const img of images) {
      const exists = await prisma.productImage.findFirst({
        where: { publicId: img.publicId },
      });
      if (!exists) {
        await prisma.productImage.create({
          data: { productId: product.id, ...img },
        });
      }
    }

    console.log(`  ✓ Product: ${product.name}`);
  }

  // ─── 5. Coupons ──────────────────────────────────────────────────────────

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: CouponType.PERCENTAGE,
      value: 10,
      minOrderAmount: 500,
      maxDiscount: 200,
      usageLimit: 1000,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "FLAT200" },
    update: {},
    create: {
      code: "FLAT200",
      type: CouponType.FIXED,
      value: 200,
      minOrderAmount: 999,
      isActive: true,
    },
  });

  console.log(`  ✓ 2 coupons created (WELCOME10, FLAT200)`);

  // ─── 6. Default Settings ─────────────────────────────────────────────────

  const defaultSettings = [
    { key: "site_name", value: "ETHNIQO" },
    { key: "site_tagline", value: "Premium Ethnic Wear Online" },
    { key: "support_email", value: "support@ethniqo.com" },
    { key: "free_shipping_threshold", value: 999 },
    { key: "currency", value: "INR" },
    { key: "currency_symbol", value: "₹" },
    { key: "items_per_page", value: 24 },
    { key: "low_stock_alert_threshold", value: 5 },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: { key: setting.key, value: setting.value },
    });
  }

  console.log(`  ✓ ${defaultSettings.length} default settings created`);

  // ─── 7. Banners ──────────────────────────────────────────────────────────

  const bannersData = [
    {
      title: "New Collection — Festive 2025",
      type: BannerType.HERO,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/ethniqo/banners/hero-festive-2025.jpg",
      mobileImageUrl: "https://res.cloudinary.com/demo/image/upload/ethniqo/banners/hero-festive-2025-mobile.jpg",
      linkUrl: "/collection/festive-2025",
      sortOrder: 1,
    },
    {
      title: "Sarees Starting ₹999",
      type: BannerType.HERO,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/ethniqo/banners/hero-sarees.jpg",
      mobileImageUrl: "https://res.cloudinary.com/demo/image/upload/ethniqo/banners/hero-sarees-mobile.jpg",
      linkUrl: "/category/sarees",
      sortOrder: 2,
    },
    {
      title: "Use code WELCOME10 — Get 10% off",
      type: BannerType.PROMO,
      imageUrl: "https://res.cloudinary.com/demo/image/upload/ethniqo/banners/promo-welcome10.jpg",
      linkUrl: "/shop",
      sortOrder: 1,
    },
  ];

  // Idempotent: delete and recreate banners
  const existingCount = await prisma.banner.count();
  if (existingCount === 0) {
    await prisma.banner.createMany({ data: bannersData });
  }

  console.log(`  ✓ 3 banners created`);

  console.log("\n✅ Seed complete!");
  console.log(`   Roles: 4 | Users: 5 (1 prod + 4 test) | Categories: 8 | Products: 10 | Coupons: 2 | Settings: 8 | Banners: 3`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
