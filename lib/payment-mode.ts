/**
 * Payment mode utility.
 *
 * Set  PAYMENT_MODE=TEST  in .env.local to bypass the real Razorpay gateway
 * and complete orders automatically with a synthetic payment ID.
 *
 * Set  PAYMENT_MODE=LIVE  (or leave unset) for production.
 */
export function isTestPaymentMode(): boolean {
  return process.env.PAYMENT_MODE === "TEST";
}
