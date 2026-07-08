import { NextRequest, NextResponse } from "next/server";
import { authRateLimit } from "@/lib/rate-limit";
import { googleLogin } from "@/services/google-auth.service";
import { REFRESH_TOKEN_COOKIE_MAX_AGE } from "@/services/auth.service";
import { z } from "zod";

const GoogleAuthSchema = z.object({
  credential: z.string().min(1, "Google credential is required"),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  const rl = authRateLimit(`google:${ip}`);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = GoogleAuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const userAgent = request.headers.get("user-agent") ?? undefined;
    const { tokens, user } = await googleLogin(parsed.data.credential, {
      ip: ip === "unknown" ? undefined : ip,
      userAgent,
    });

    const response = NextResponse.json(
      { success: true, data: { accessToken: tokens.accessToken, user } },
      { status: 200 }
    );

    response.cookies.set("accessToken", tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 15,
      path: "/",
    });

    response.cookies.set("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: REFRESH_TOKEN_COOKIE_MAX_AGE,
      path: "/",
    });

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Google authentication failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: message.includes("deactivated") ? 403 : 401 }
    );
  }
}
