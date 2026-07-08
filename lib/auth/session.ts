import { cookies, headers } from "next/headers";
import { verifyToken, type TokenPayload } from "./jwt";
import { prisma } from "@/lib/prisma";

export async function getSession(): Promise<TokenPayload | null> {
  let token: string | undefined;

  try {
    const headersList = await headers();
    const authHeader = headersList.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }
  } catch {
    // headers() throws outside request context
  }

  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get("accessToken")?.value;
    } catch {
      // cookies() throws outside request context
    }
  }

  if (!token) return null;

  try {
    return await verifyToken(token);
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<TokenPayload> {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

export async function requireAdmin(): Promise<TokenPayload> {
  const session = await requireSession();
  if (!["ADMIN", "MANAGER"].includes(session.roleName)) {
    throw new Error("Forbidden");
  }
  return session;
}

export async function requireRole(roleName: string): Promise<TokenPayload> {
  const session = await requireSession();
  if (session.roleName !== roleName) throw new Error("Forbidden");
  return session;
}

export async function useCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  return prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      avatar: true,
      phone: true,
      isActive: true,
      role: { select: { name: true } },
      createdAt: true,
    },
  });
}
