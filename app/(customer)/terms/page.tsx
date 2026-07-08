import type { Metadata } from "next";
import Container from "@/components/layout/Container";

export const metadata: Metadata = {
  title: "Terms & Conditions — Rihla Fashion",
  description: "Read Rihla Fashion's terms and conditions governing the use of our platform and services.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <Container className="py-14 max-w-3xl">
      <h1 className="text-3xl font-display font-normal text-foreground mb-2">Terms &amp; Conditions</h1>
      <p className="text-xs text-muted-foreground mb-8">Last updated: June 2025</p>

      <div className="space-y-8 text-base text-foreground/90 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground">By accessing or using the Rihla Fashion platform, you agree to be bound by these Terms and Conditions. If you do not agree, please discontinue use immediately.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">2. Use of the Platform</h2>
          <p className="text-muted-foreground">You agree to use Rihla Fashion solely for lawful purposes. You must not misuse the platform — including attempting to gain unauthorised access, submitting fraudulent orders, or violating any applicable laws.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">3. Account Responsibility</h2>
          <p className="text-muted-foreground">You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. Notify us immediately at <a href="mailto:support@rihlafashion.com" className="text-primary hover:underline">support@rihlafashion.com</a> if you suspect unauthorised access.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">4. Orders and Payments</h2>
          <p className="text-muted-foreground">All orders are subject to product availability. Prices are shown in Indian Rupees (INR) and include applicable taxes. Payment is processed securely via Razorpay. An order is confirmed only after successful payment.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">5. Shipping and Delivery</h2>
          <p className="text-muted-foreground">Delivery timelines are estimates and may vary. Rihla Fashion is not liable for delays caused by courier partners, natural events, or circumstances beyond our control.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">6. Returns and Refunds</h2>
          <p className="text-muted-foreground">Returns are accepted within 7 days of delivery for defective or incorrectly shipped items. Refunds are processed to the original payment method within 7–10 business days. Custom or sale items are non-returnable unless defective.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">7. Intellectual Property</h2>
          <p className="text-muted-foreground">All content on this platform — including logos, images, text, and designs — is owned by Rihla Fashion or its licensors. Unauthorised reproduction or distribution is prohibited.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">8. Governing Law</h2>
          <p className="text-muted-foreground">These terms are governed by the laws of India. Disputes shall be subject to the exclusive jurisdiction of the courts in Surat, Gujarat.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">9. Contact</h2>
          <p className="text-muted-foreground">Questions? Email us at <a href="mailto:support@rihlafashion.com" className="text-primary hover:underline">support@rihlafashion.com</a>.</p>
        </section>
      </div>
    </Container>
  );
}
