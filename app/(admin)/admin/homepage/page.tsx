import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import HomepageSectionsClient from "./_components/HomepageSectionsClient";

export const metadata: Metadata = { title: "Homepage Sections — Admin" };

export default async function AdminHomepagePage() {
  await requireAdminOrRedirect();
  return (
      <HomepageSectionsClient />
   
  );
}
