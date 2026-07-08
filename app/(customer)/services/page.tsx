import type { Metadata } from "next";
import Container from "@/components/layout/Container";
import { Truck, RotateCcw, Shield, Headphones, CreditCard, Gift } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Services — Rihla Fashion",
  description: "Discover Rihla Fashion's services — fast delivery, easy returns, secure payments, and dedicated customer support.",
  alternates: { canonical: "/services" },
};

const services = [
  {
    icon: Truck,
    title: "Free Shipping",
    desc: "Enjoy free shipping on all orders above ₹999. Express delivery available at checkout.",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    desc: "7-day hassle-free returns on all eligible products. No questions asked for manufacturing defects.",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    desc: "All transactions are encrypted and processed securely via Razorpay — supporting UPI, cards, and net banking.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    desc: "Our support team is available Mon–Sat, 10am–6pm IST via email, phone, and live chat.",
  },
  {
    icon: CreditCard,
    title: "Flexible Payment",
    desc: "Pay via UPI, debit/credit cards, net banking, wallets, and EMI options on eligible orders.",
  },
  {
    icon: Gift,
    title: "Gift Wrapping",
    desc: "Add a personal touch with our premium gift wrapping service, available at checkout for special occasions.",
  },
];

export default function ServicesPage() {
  return (
    <Container className="py-14 max-w-5xl">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-display font-normal text-foreground mb-3">Our Services</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Everything we do is designed to make your Rihla Fashion experience seamless, safe, and enjoyable.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="rounded-2xl border border-border bg-card p-6 space-y-3 hover:shadow-sm transition-shadow">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-base font-semibold text-foreground">{s.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-14 rounded-2xl bg-primary/5 border border-primary/20 p-8 text-center">
        <h2 className="text-xl font-display font-normal text-foreground mb-2">Need something specific?</h2>
        <p className="text-muted-foreground mb-4">Our team is always happy to help with custom requirements, bulk orders, or special occasions.</p>
        <a
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Contact Us
        </a>
      </div>
    </Container>
  );
}
