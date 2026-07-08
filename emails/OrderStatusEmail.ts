import { prisma } from "@/lib/prisma";
import { emailWrapper } from "./layouts/EmailLayout";
import { getResend } from "@/lib/resend";

const STATUS_LABELS: Record<string, string> = {
  CONFIRMED:      "Confirmed",
  PROCESSING:     "Being Processed",
  SHIPPED:        "Shipped",
  DELIVERED:      "Delivered",
  CANCELLED:      "Cancelled",
  PAYMENT_FAILED: "Payment Failed",
  RETURNED:       "Returned",
};

const STATUS_COLOR: Record<string, string> = {
  CONFIRMED:      "#16a34a",
  PROCESSING:     "#d97706",
  SHIPPED:        "#2563eb",
  DELIVERED:      "#16a34a",
  CANCELLED:      "#dc2626",
  PAYMENT_FAILED: "#dc2626",
  RETURNED:       "#9ca3af",
};

interface SendStatusEmailArgs {
  orderId: string;
  orderNumber: string;
  newStatus: string;
  userEmail: string;
  userName: string;
  trackingNumber?: string;
}

export async function sendOrderStatusEmail({
  orderId,
  orderNumber,
  newStatus,
  userEmail,
  userName,
  trackingNumber,
}: SendStatusEmailArgs): Promise<void> {
  const label = STATUS_LABELS[newStatus] ?? newStatus;
  const color = STATUS_COLOR[newStatus] ?? "#111827";

  let body = "";
  if (newStatus === "SHIPPED" && trackingNumber) {
    body = `
      <div style="background:#eff6ff;border-radius:8px;padding:16px;margin:0 0 24px;">
        <p style="margin:0 0 4px;font-size:13px;color:#1d4ed8;font-weight:600;">Tracking Number</p>
        <p style="margin:0;font-size:18px;font-weight:700;color:#1e3a8a;font-family:monospace;">${trackingNumber}</p>
      </div>
      <p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
        Your package is on its way! Use the tracking number above to track your delivery.
      </p>`;
  } else if (newStatus === "DELIVERED") {
    body = `<p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
      Your order has been delivered! We hope you love your purchase. 
      If you have any questions or concerns, please don't hesitate to reach out.
    </p>`;
  } else if (newStatus === "CANCELLED") {
    body = `<p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
      Your order has been cancelled. If you paid online, a refund will be processed within 5–7 business days.
      For questions, contact our support team.
    </p>`;
  } else if (newStatus === "PROCESSING") {
    body = `<p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
      Great news! Your order is now being processed and prepared for dispatch. 
      We'll notify you as soon as it ships.
    </p>`;
  } else {
    body = `<p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
      Your order status has been updated. Log in to your account for more details.
    </p>`;
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://rihlafashion.com";

  const content = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:600;">Order Update</h2>
    <p style="margin:0 0 4px;color:#4b5563;font-size:15px;">Hi ${userName},</p>
    <p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
      Your order status has been updated.
    </p>

    <div style="background:#f9fafb;border-radius:8px;padding:16px;margin:0 0 24px;display:flex;align-items:center;gap:12px;">
      <div>
        <p style="margin:0 0 4px;font-size:13px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">Order Number</p>
        <p style="margin:0 0 8px;font-size:18px;font-weight:700;color:#111827;font-family:monospace;">${orderNumber}</p>
        <p style="margin:0;font-size:13px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">New Status</p>
        <p style="margin:0;font-size:16px;font-weight:700;color:${color};">${label}</p>
      </div>
    </div>

    ${body}

    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
      <tr>
        <td align="center">
          <a href="${appUrl}/account/orders/${orderId}"
             style="display:inline-block;background-color:#c0392b;color:#ffffff;padding:14px 32px;border-radius:6px;font-size:15px;font-weight:600;text-decoration:none;letter-spacing:0.5px;">
            View Order
          </a>
        </td>
      </tr>
    </table>

    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
    <p style="margin:0;color:#9ca3af;font-size:13px;">
      Questions? Reply to this email or contact <a href="mailto:support@rihlafashion.com" style="color:#c0392b;">support@rihlafashion.com</a>
    </p>
  `;

  const html = emailWrapper(content, `Order ${orderNumber} — ${label}`);
  const resend = getResend();

  const result = await resend.emails.send({
    from: "Rihla Fashion <orders@rihlafashion.com>",
    to: userEmail,
    subject: `Order ${orderNumber} — ${label}`,
    html,
  });

  await prisma.emailLog.create({
    data: {
      to: userEmail,
      subject: `Order ${orderNumber} — ${label}`,
      template: "OrderStatus",
      status: result.error ? "FAILED" : "SENT",
      errorMessage: result.error?.message ?? null,
    },
  });
}
