import type { Metadata } from "next";
import Container from "@/components/layout/Container";

export const metadata: Metadata = {
  title: "Privacy Policy — Rihla Fashion",
  description: "Read Rihla Fashion's privacy policy — how we collect, use, and protect your personal information.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <Container className="py-14 max-w-3xl">
      <h1 className="text-3xl font-display font-normal text-foreground mb-2">Privacy Policy</h1>
      <p className="text-xs text-muted-foreground mb-8">Last updated: June 2025</p>

      <div className="space-y-8 text-base text-foreground/90 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">1. Information We Collect</h2>
          <p className="text-muted-foreground">We collect information you provide directly — such as your name, email address, phone number, and delivery addresses when you create an account or place an order. We also collect payment transaction data (processed securely via Razorpay) and usage data such as browsing behaviour on our platform.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">2. How We Use Your Information</h2>
          <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
            <li>To process and fulfil your orders</li>
            <li>To send order confirmations and shipping updates</li>
            <li>To improve our platform and personalise your experience</li>
            <li>To prevent fraud and ensure account security</li>
            <li>To comply with legal obligations</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">3. Data Sharing</h2>
          <p className="text-muted-foreground">We do not sell your personal data. We share information only with trusted partners necessary to operate our service — such as payment processors (Razorpay), shipping providers, and email services — all bound by confidentiality agreements.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">4. Cookies</h2>
          <p className="text-muted-foreground">We use cookies for authentication, session management, and analytics. You can disable cookies in your browser settings, though some features may not function properly.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">5. Data Security</h2>
          <p className="text-muted-foreground">We implement industry-standard security measures including encrypted connections (HTTPS), hashed passwords, and token-based authentication. No method of transmission over the internet is 100% secure, but we strive to protect your data.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">6. Your Rights</h2>
          <p className="text-muted-foreground">You have the right to access, update, or delete your personal data. To exercise these rights, contact us at <a href="mailto:support@rihlafashion.com" className="text-primary hover:underline">support@rihlafashion.com</a>.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">7. Contact</h2>
          <p className="text-muted-foreground">For privacy-related queries, reach us at <a href="mailto:support@rihlafashion.com" className="text-primary hover:underline">support@rihlafashion.com</a> or write to Rihla Fashion Pvt. Ltd., 123 Fabric Lane, Surat, Gujarat — 395002.</p>
        </section>
      </div>
    </Container>
  );
}
