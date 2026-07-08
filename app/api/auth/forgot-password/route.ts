import { NextRequest, NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/schemas/auth.schema";
import { forgotPassword } from "@/services/auth.service";
import { authRateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  const rl = authRateLimit(ip);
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

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Validation failed", data: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Always return success to prevent email enumeration
  await forgotPassword(parsed.data.email).catch(() => null);

  return NextResponse.json(
    { success: true, data: { message: "If an account exists, a reset link has been sent." } },
    { status: 200 }
  );
}
