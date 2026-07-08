import { NextResponse } from "next/server";
import { releaseStaleReservations } from "@/services/inventory.service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret =
    req.headers.get("x-cron-secret") ?? url.searchParams.get("secret");

  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const released = await releaseStaleReservations();
    console.log(`[Cron] release-reservations: released ${released} stale reservations`);
    return NextResponse.json({ success: true, released });
  } catch (error) {
    console.error("[Cron] release-reservations failed:", error);
    const msg = error instanceof Error ? error.message : "Cron job failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
