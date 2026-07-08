import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { logout } from "@/services/auth.service";

export async function POST() {
  const session = await getSession();

  if (session?.userId) {
    try {
      await logout(session.userId);
    } catch {
      // Silently fail — clear cookies regardless
    }
  }

  const response = NextResponse.json({ success: true, data: null });
  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");
  return response;
}
