import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { success: false, error: "Orders must be created through the checkout flow after payment verification." },
    { status: 405 }
  );
}
