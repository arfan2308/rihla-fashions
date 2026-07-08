import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Rihla Fashion Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdminOrRedirect();

  return <AdminShell user={user}>{children}</AdminShell>;
}
