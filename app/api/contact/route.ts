import { NextResponse, type NextRequest } from "next/server";
import { contactSchema } from "@/schemas/cms.schema";
import { createContactSubmission } from "@/services/cms.service";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const rl = rateLimit(`contact:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const body = await req.json() as unknown;
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: "Invalid input", issues: parsed.error.flatten() }, { status: 422 });
  }
  try {
    await createContactSubmission(parsed.data);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("POST /api/contact:", err);
    return NextResponse.json({ success: false, error: "Failed to submit" }, { status: 500 });
  }
}
