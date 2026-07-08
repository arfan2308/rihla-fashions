import { cloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

export async function uploadProductImage(
  fileBuffer: Buffer,
  mimeType: string,
  folder = "ethniqo/products"
): Promise<UploadResult> {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local"
    );
  }
  if (!ALLOWED_MIME.includes(mimeType)) {
    throw new Error(`Unsupported file type: ${mimeType}. Allowed: JPEG, PNG, WebP.`);
  }
  if (fileBuffer.length > MAX_BYTES) {
    throw new Error(`File too large (${(fileBuffer.length / 1024 / 1024).toFixed(1)} MB). Max: 5 MB.`);
  }

  const dataUri = `data:${mimeType};base64,${fileBuffer.toString("base64")}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
    quality: "auto",
    fetch_format: "auto",
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
  };
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export async function addProductImageRecord(
  productId: string,
  data: { url: string; publicId: string; alt?: string; width?: number; height?: number; sortOrder?: number; isPrimary?: boolean }
) {
  const hasPrimary = await prisma.productImage.count({ where: { productId, isPrimary: true } });
  return prisma.productImage.create({
    data: {
      productId,
      url: data.url,
      publicId: data.publicId,
      alt: data.alt,
      width: data.width,
      height: data.height,
      sortOrder: data.sortOrder ?? 0,
      isPrimary: hasPrimary === 0 ? true : (data.isPrimary ?? false),
    },
  });
}

export async function deleteProductImageRecord(imageId: string) {
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) throw new Error("Image not found");

  await deleteCloudinaryImage(image.publicId);
  await prisma.productImage.delete({ where: { id: imageId } });

  if (image.isPrimary) {
    const next = await prisma.productImage.findFirst({
      where: { productId: image.productId },
      orderBy: { sortOrder: "asc" },
    });
    if (next) {
      await prisma.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
    }
  }
}
