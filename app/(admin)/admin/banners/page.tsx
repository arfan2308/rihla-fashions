import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import AdminBannersClient from "./_components/AdminBannersClient";

export const metadata: Metadata = { title: "Banner Management — Admin" };

export default async function AdminBannersPage() {
  await requireAdminOrRedirect();
  return (
    
      <AdminBannersClient />
   
  );
}
