import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/services/payment.service";
import { confirmFromWebhook, releaseCheckoutSession } from "@/services/checkout.service";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface RazorpayPaymentEntity {
  id: string;
  order_id: string;
  status?: string;
  error_code?: string;
  error_description?: string;
}

interface RazorpayWebhookPayload {
  event: string;
  payload: {
    payment?: {
      entity: RazorpayPaymentEntity;
    };
  };
}

export async function POST(req: Request) {
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const rawBody = await req.text();

  // ── Audit log (all calls, valid or invalid) ─────────────────────────────────
  async function logWebhook(event: string, valid: boolean, notes?: string) {
    await prisma.auditLog.create({
      data: {
        action: "WEBHOOK_RAZORPAY",
        entityType: "RazorpayWebhook",
        entityId: event || "unknown",
        changes: { valid, notes: notes ?? null, signaturePresent: !!signature },
      },
    }).catch(() => null);
  }

  if (!signature) {
    await logWebhook("unknown", false, "Missing signature header");
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  // ── Signature verification ──────────────────────────────────────────────────
  let isValid = false;
  try {
    isValid = verifyWebhookSignature(rawBody, signature);
  } catch {
    await logWebhook("unknown", false, "Signature verification threw");
    return NextResponse.json({ error: "Signature verification failed" }, { status: 401 });
  }

  if (!isValid) {
    await logWebhook("unknown", false, "Invalid signature");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // ── Parse event ─────────────────────────────────────────────────────────────
  let body: RazorpayWebhookPayload;
  try {
    body = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    await logWebhook("parse_error", false, "JSON parse failed");
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = body.event;
  const payment = body.payload?.payment?.entity;

  await logWebhook(event, true);

  // ── Handle events ───────────────────────────────────────────────────────────
  if (event === "payment.captured") {
    if (!payment) return NextResponse.json({ ok: true });
    const { id: razorpayPaymentId, order_id: razorpayOrderId } = payment;
    try {
      const session = await prisma.checkoutSession.findUnique({ where: { razorpayOrderId } });
      if (session) {
        await confirmFromWebhook(razorpayOrderId, razorpayPaymentId);
      } else {
        console.warn(`payment.captured: No checkout session for ${razorpayOrderId}. Ignoring (legacy or non-checkout order).`);
      }
    } catch (err) {
      console.error("payment.captured handler error:", err);
      return NextResponse.json({ error: "Processing failed" }, { status: 500 });
    }
  }

  if (event === "payment.failed") {
    if (!payment) return NextResponse.json({ ok: true });
    const { order_id: razorpayOrderId } = payment;
    try {
      const session = await prisma.checkoutSession.findUnique({ where: { razorpayOrderId } });
      if (session) {
        await releaseCheckoutSession(razorpayOrderId);
      } else {
        console.warn(`payment.failed: No checkout session for ${razorpayOrderId}. Ignoring (legacy or non-checkout order).`);
      }
    } catch (err) {
      console.error("payment.failed handler error:", err);
      return NextResponse.json({ error: "Processing failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
