import { NextRequest, NextResponse } from "next/server";
import { refreshTokens, REFRESH_TOKEN_COOKIE_MAX_AGE } from "@/services/auth.service";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  const rl = rateLimit(`auth-refresh:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { success: false, error: "No refresh token provided" },
      { status: 401 }
    );
  }

  try {
    const { tokens, user } = await refreshTokens(refreshToken);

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
    const response = NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Token refresh failed" },
      { status: 401 }
    );
    response.cookies.delete("accessToken");
    response.cookies.delete("refreshToken");
    return response;
  }
}
