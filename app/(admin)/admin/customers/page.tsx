import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import AdminCustomersClient from "./_components/AdminCustomersClient";

export const metadata: Metadata = { title: "Customers — Admin" };

export default async function AdminCustomersPage() {
  await requireAdminOrRedirect();
  return (
   
      <AdminCustomersClient />
    
  );
}
