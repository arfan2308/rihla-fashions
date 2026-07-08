import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { success: false, error: "Payment must be initiated through the checkout flow." },
    { status: 405 }
  );
}
