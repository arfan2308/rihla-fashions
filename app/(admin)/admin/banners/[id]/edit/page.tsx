import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import AdminShell from "@/components/admin/AdminShell";
import { getBannerById } from "@/services/banner.service";
import BannerForm from "../../_components/BannerForm";

export const metadata: Metadata = { title: "Edit Banner — Admin" };

export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  const [user, { id }] = await Promise.all([requireAdminOrRedirect(), params]);
  const banner = await getBannerById(id);
  if (!banner) notFound();

  const initialData = {
    id: banner.id,
    title: banner.title ?? "",
    subtitle: banner.subtitle ?? "",
    badge: banner.badge ?? "",
    ctaText: banner.ctaText ?? "",
    linkUrl: banner.linkUrl ?? "",
    imageUrl: banner.imageUrl,
    mobileImageUrl: banner.mobileImageUrl ?? "",
    isActive: banner.isActive,
    sortOrder: banner.sortOrder,
    type: banner.type,
    startsAt: banner.startsAt ? banner.startsAt.toISOString().slice(0, 16) : "",
    expiresAt: banner.expiresAt ? banner.expiresAt.toISOString().slice(0, 16) : "",
  };

  return (
    <AdminShell user={user}>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-normal text-foreground">Edit Banner</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Update images, content, and schedule settings.</p>
        </div>
        <BannerForm mode="edit" initialData={initialData} />
      </div>
    </AdminShell>
  );
}
