import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import AdminShell from "@/components/admin/AdminShell";
import BannerForm from "../_components/BannerForm";

export const metadata: Metadata = { title: "Create Banner — Admin" };

export default async function CreateBannerPage() {
  const user = await requireAdminOrRedirect();
  return (
    <AdminShell user={user}>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-normal text-foreground">Create Banner</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Upload images and configure display settings.</p>
        </div>
        <BannerForm mode="create" />
      </div>
    </AdminShell>
  );
}
