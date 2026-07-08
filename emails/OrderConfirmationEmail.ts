import { prisma } from "@/lib/prisma";
import { emailWrapper } from "./layouts/EmailLayout";
import { getResend } from "@/lib/resend";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export async function sendOrderConfirmationEmail(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: {
          product: { select: { name: true } },
          variant: { select: { attributes: true } },
        },
      },
    },
  });

  if (!order) return;

  const address = order.addressSnapshot as {
    name: string; line1: string; line2?: string | null;
    city: string; state: string; pincode: string; country: string;
  };

  const itemRows = order.items
    .map((item) => {
      const attrs = item.variant?.attributes as Record<string, string> ?? {};
      const attrText = Object.values(attrs).filter(Boolean).join(" / ");
      return `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #f3f4f6;font-size:14px;color:#374151;">
          ${item.product.name}${attrText ? ` <span style="color:#9ca3af;font-size:12px;">(${attrText})</span>` : ""}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #f3f4f6;font-size:14px;color:#374151;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #f3f4f6;font-size:14px;color:#374151;text-align:right;">${fmt.format(Number(item.total))}</td>
      </tr>`;
    })
    .join("");

  const discount = Number(order.discount);
  const shipping = Number(order.shippingCharge);

  const content = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:600;">Order Confirmed!</h2>
    <p style="margin:0 0 4px;color:#4b5563;font-size:15px;">Hi ${order.user.name},</p>
    <p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
      Thank you for your order. We've received your payment and are getting it ready.
    </p>

    <div style="background:#f9fafb;border-radius:8px;padding:16px;margin:0 0 24px;">
      <p style="margin:0 0 4px;font-size:13px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">Order Number</p>
      <p style="margin:0;font-size:18px;font-weight:700;color:#111827;font-family:monospace;">${order.orderNumber}</p>
    </div>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
      <thead>
        <tr style="background:#f3f4f6;">
          <th style="padding:10px 8px;text-align:left;font-size:12px;color:#6b7280;font-weight:600;text-transform:uppercase;">Item</th>
          <th style="padding:10px 8px;text-align:center;font-size:12px;color:#6b7280;font-weight:600;text-transform:uppercase;">Qty</th>
          <th style="padding:10px 8px;text-align:right;font-size:12px;color:#6b7280;font-weight:600;text-transform:uppercase;">Amount</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
      <tr>
        <td style="font-size:14px;color:#4b5563;padding:4px 0;">Subtotal</td>
        <td style="font-size:14px;color:#4b5563;text-align:right;padding:4px 0;">${fmt.format(Number(order.subtotal))}</td>
      </tr>
      ${discount > 0 ? `
      <tr>
        <td style="font-size:14px;color:#16a34a;padding:4px 0;">Discount</td>
        <td style="font-size:14px;color:#16a34a;text-align:right;padding:4px 0;">−${fmt.format(discount)}</td>
      </tr>` : ""}
      <tr>
        <td style="font-size:14px;color:#4b5563;padding:4px 0;">Shipping</td>
        <td style="font-size:14px;color:${shipping === 0 ? "#16a34a" : "#4b5563"};text-align:right;padding:4px 0;">${shipping === 0 ? "FREE" : fmt.format(shipping)}</td>
      </tr>
      <tr style="border-top:1px solid #e5e7eb;">
        <td style="font-size:16px;font-weight:700;color:#111827;padding:8px 0 0;">Total Paid</td>
        <td style="font-size:16px;font-weight:700;color:#111827;text-align:right;padding:8px 0 0;">${fmt.format(Number(order.total))}</td>
      </tr>
    </table>

    <div style="background:#f9fafb;border-radius:8px;padding:16px;margin:0 0 24px;">
      <p style="margin:0 0 8px;font-size:13px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.5px;">Deliver To</p>
      <p style="margin:0 0 2px;font-size:14px;font-weight:600;color:#111827;">${address.name}</p>
      <p style="margin:0 0 2px;font-size:14px;color:#374151;">${address.line1}${address.line2 ? `, ${address.line2}` : ""}</p>
      <p style="margin:0;font-size:14px;color:#374151;">${address.city}, ${address.state} — ${address.pincode}</p>
    </div>

    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
    <p style="margin:0;color:#9ca3af;font-size:13px;">
      If you have any questions about your order, reply to this email or contact our support team.
      Rihla Fashion — Premium Fashion Store.
    </p>
  `;

  const html = emailWrapper(content, `Order Confirmed — ${order.orderNumber}`);
  const resend = getResend();

  const emailResult = await resend.emails.send({
    from: "Rihla Fashion <orders@rihlafashion.com>",
    to: order.user.email,
    subject: `Order Confirmed — ${order.orderNumber}`,
    html,
  });

  await prisma.emailLog.create({
    data: {
      to: order.user.email,
      subject: `Order Confirmed — ${order.orderNumber}`,
      template: "OrderConfirmation",
      status: emailResult.error ? "FAILED" : "SENT",
      errorMessage: emailResult.error?.message ?? null,
    },
  });
}
