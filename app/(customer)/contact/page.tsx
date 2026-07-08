import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/layout/Container";
import ContactForm from "@/components/cms/ContactForm";
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter, ShieldCheck, RefreshCw, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us — Rihla Fashions",
  description: "Get in touch with Rihla Fashions for queries about orders, products, or any other assistance.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Rihla Fashions",
    url: "https://rihlafashion.com/contact", // Preserved per fallback routing rules
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://rihlafashion.com" },
        { "@type": "ListItem", position: 2, name: "Contact", item: "https://rihlafashion.com/contact" },
      ],
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      
      {/* 1. Hero Section */}
      <section className="relative w-full bg-soft border-b border-border/60">
        <div className="absolute inset-0 z-0 opacity-30 mix-blend-multiply dark:mix-blend-overlay bg-cover bg-center bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1600')]" />
        <Container className="relative z-10 py-20 md:py-28 text-center max-w-3xl">
          <span className="text-xs uppercase tracking-widest text-primary font-medium mb-3 block">
            Client Concierge
          </span>
          <h1 className="font-display text-4xl md:text-5xl text-foreground font-normal tracking-wide leading-tight mb-4">
            We&apos;d Love to Hear From You
          </h1>
          <p className="text-muted-foreground text-base max-w-xl mx-auto leading-relaxed font-light">
            Our specialized atelier support team is available to assist you with bespoke sizing, order tracking, and sourcing queries within 1–2 business days.
          </p>
        </Container>
      </section>

      {/* Main Core Content Grid */}
      <section className="py-20 bg-background">
        <Container className="max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            
            {/* 2. Contact Information Panel (Left Column) */}
            <div className="lg:col-span-5 space-y-10">
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-foreground font-light tracking-wide">Direct Channels</h2>
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Connect directly with our house representatives</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
                {/* Email Card */}
                <div className="group border border-border bg-soft/50 p-5 rounded-md hover:border-primary/40 transition-all duration-300">
                  <div className="flex items-center gap-3.5 mb-2">
                    <Mail className="h-4 w-4 text-primary" />
                    <h3 className="font-display text-sm font-medium text-foreground tracking-wide">Digital Desk</h3>
                  </div>
                  <a href="mailto:support@rihlafashion.com" className="text-sm text-muted-foreground hover:text-primary transition-colors block pl-7 font-light">
                    support@rihlafashions.com
                  </a>
                </div>

                {/* Phone Card */}
                <div className="group border border-border bg-soft/50 p-5 rounded-md hover:border-primary/40 transition-all duration-300">
                  <div className="flex items-center gap-3.5 mb-2">
                    <Phone className="h-4 w-4 text-primary" />
                    <h3 className="font-display text-sm font-medium text-foreground tracking-wide">Tele-Assistance</h3>
                  </div>
                  <div className="pl-7 space-y-0.5">
                    <a href="tel:+919876543210" className="text-sm text-muted-foreground hover:text-primary transition-colors block font-light">
                      +91 98765 43210
                    </a>
                    <span className="text-xs text-muted-foreground block font-light">Mon–Sat, 10:00 AM – 6:00 PM IST</span>
                  </div>
                </div>

                {/* Address Card */}
                <div className="group border border-border bg-soft/50 p-5 rounded-md hover:border-primary/40 transition-all duration-300 sm:col-span-2 lg:col-span-1">
                  <div className="flex items-center gap-3.5 mb-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    <h3 className="font-display text-sm font-medium text-foreground tracking-wide">The Flagship Atelier</h3>
                  </div>
                  <p className="text-sm text-muted-foreground pl-7 leading-relaxed font-light">
                    Rihla Fashions Pvt. Ltd.<br />123, Fabric Lane, Corporate Enclave<br />Surat, Gujarat — 395002
                  </p>
                </div>
              </div>

              {/* 4. Refined Social Media Layout */}
              <div className="pt-4 border-t border-border">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium mb-4">Editorial Channels</p>
                <div className="flex gap-4">
                  {[
                    { icon: <Instagram className="h-4 w-4" />, url: "https://instagram.com/rihlafashion", label: "Instagram" },
                    { icon: <Facebook className="h-4 w-4" />, url: "https://facebook.com/rihlafashion", label: "Facebook" },
                    { icon: <Twitter className="h-4 w-4" />, url: "https://twitter.com/rihlafashion", label: "Twitter" }
                  ].map((social, i) => (
                    <a 
                      key={i}
                      href={social.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      aria-label={social.label} 
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary bg-background shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>

              {/* 5. Styled Google Map Container */}
              <div className="rounded-md overflow-hidden border border-border shadow-sm bg-muted p-1.5">
                <iframe
                  title="Rihla Fashions location map"
                  src="https://maps.google.com/maps?q=Surat,Gujarat,India&z=13&output=embed"
                  width="100%"
                  height="220"
                  loading="lazy"
                  className="block rounded-md grayscale opacity-80 contrast-125 dark:invert"
                />
              </div>
            </div>

            {/* 3. Contact Form Wrapper Block (Right Column) */}
            <div className="lg:col-span-7 w-full">
              <div className="rounded-xl border border-border bg-card/60 shadow-sm p-6 md:p-10 space-y-6">
                <div className="space-y-1">
                  <h3 className="font-display text-2xl text-foreground font-light tracking-wide">Write to the House</h3>
                  <p className="text-xs text-muted-foreground">Please completely fill out the dossier field details below.</p>
                </div>
                {/* Embedded Functional Component Logic Preserved 100% */}
                <ContactForm />
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* 6. Additional Luxury Trust Grid */}
      <section className="py-16 bg-soft border-y border-border/60">
        <Container className="max-w-5xl">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-2">
              <Truck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-display text-base text-foreground font-medium tracking-wide">Premium Shipping</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-light">Meticulously packaged and expedited via leading tracked courier operations globally.</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-2">
              <RefreshCw className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-display text-base text-foreground font-medium tracking-wide">Seamless Returns</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-light">Complimentary returns processing and curation collections window inside 14 days.</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-2">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-display text-base text-foreground font-medium tracking-wide">Guaranteed Authenticity</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-light">Direct certifications matching genuine hand-spun luxury Indian legacy artisan guilds.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 7. Call To Action (CTA) */}
      <section className="bg-foreground text-background py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-cover bg-center bg-[url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1200')]" />
        <Container className="relative z-10 max-w-xl space-y-5">
          <h2 className="font-display text-3xl md:text-4xl font-light tracking-wide">Need Wardrobe Assistance?</h2>
          <p className="text-sm text-background/50 font-light leading-relaxed max-w-sm mx-auto">
            Allow our bespoke coordinators to guide you through matching accessories, collection edits, and new drops.
          </p>
          <div className="pt-4">
            <Link 
              href="/shop" 
              className="inline-block bg-background text-foreground text-xs tracking-widest uppercase px-8 py-3.5 hover:bg-background/80 transition-colors duration-300 font-medium"
            >
              Shop Collection
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}