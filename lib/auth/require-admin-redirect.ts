import { redirect } from "next/navigation";
import { getSession } from "./session";
import { prisma } from "@/lib/prisma";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  roleName: string;
}

export async function requireAdminOrRedirect(): Promise<AdminUser> {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  if (!["ADMIN", "MANAGER"].includes(session.roleName)) {
    redirect("/admin/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      avatar: true,
      isActive: true,
      role: { select: { name: true } },
    },
  });

  if (!user || !user.isActive) {
    redirect("/admin/login");
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
    roleName: user.role.name as string,
  };
}
