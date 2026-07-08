import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/layout/Container";

export const metadata: Metadata = {
  title: "About Us — Rihla Fashions",
  description: "Learn about Rihla Fashions — celebrating Indian craftsmanship, heritage textiles, and sustainable premium fashion.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "About Rihla Fashions",
    description: "Celebrating Indian craftsmanship and heritage fashion.",
    url: "https://rihlafashion.com/about", // Preserved per project routing rules
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      
      {/* 1. Hero Section */}
      <section className="relative w-full bg-soft border-b border-border/60">
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-multiply dark:mix-blend-overlay bg-cover bg-center bg-[url('https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1600')]" />
        <Container className="relative z-10 py-24 md:py-32 text-center max-w-4xl">
          <span className="text-xs uppercase tracking-widest text-primary font-medium mb-3 block">
            Our Heritage
          </span>
          <h1 className="font-display text-4xl md:text-6xl text-foreground font-normal tracking-wide leading-tight mb-6">
            Crafting Timeless Fashion, <br />
            <span className="italic">Inspired by Tradition.</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-light">
            Rihla Fashions is a luxury celebration of India&apos;s rich textile heritage — a curated fashion destination where ancestral tradition meets contemporary silhouette.
          </p>
        </Container>
      </section>

      {/* 2. Brand Story Section */}
      <section className="py-20 md:py-28 bg-background">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 pr-0 md:pr-8">
              <span className="text-xs uppercase tracking-widest text-primary font-medium block">
                The Narrative
              </span>
              <h2 className="font-display text-3xl md:text-4xl text-foreground font-light tracking-wide">
                Threads of Generations
              </h2>
              <p className="text-foreground/80 leading-relaxed font-light">
                Founded with a deep-seated passion for authentic Indian craftsmanship, Rihla Fashions brings you handpicked ethnic and fusion wear from master artisans across India. 
              </p>
              <p className="text-muted-foreground leading-relaxed font-light">
                Every single piece in our collection tells a vivid story — of generations of weavers, block-printers, dyers, and structural craftspeople who pour their soul into every thread. We transform ancient techniques into modern editorial statements.
              </p>
            </div>
            <div className="relative aspect-[3/4] w-full bg-muted overflow-hidden group">
              <img 
                src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=1000" 
                alt="Artisan loom craftsmanship" 
                className="w-full h-full object-cover grayscale tracking-wide group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Our Mission Block */}
      <section className="py-16 bg-soft">
        <Container className="max-w-4xl text-center">
          <div className="w-12 h-[1px] bg-primary mx-auto mb-8" />
          <h2 className="font-display text-2xl md:text-3xl italic text-foreground font-light mb-4">
            Our Mission
          </h2>
          <p className="text-xl md:text-2xl text-foreground/90 font-light tracking-wide max-w-3xl mx-auto leading-relaxed">
            &quot;To make genuine luxury Indian craftsmanship accessible, celebrated, and beautifully woven into the modern global wardrobe — empowering indigenous artisans while upholding slow fashion principles.&quot;
          </p>
          <div className="w-12 h-[1px] bg-primary mx-auto mt-8" />
        </Container>
      </section>

      {/* 4. Our Values */}
      <section className="py-20 md:py-28 bg-background">
        <Container>
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="font-display text-3xl text-foreground tracking-wide font-light">What We Stand For</h2>
            <p className="text-sm text-muted-foreground uppercase tracking-widest mt-2">The pillars of our atelier</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { title: "Authenticity", desc: "Every garment is ethically sourced directly from verified legacy artisans and weaving clusters." },
              { title: "Sustainability", desc: "We prioritize small-batch manufacturing, natural organic fibers, eco-friendly dyes, and circular design." },
              { title: "Quality", desc: "Each piece undergoes a meticulous multi-step quality review framework before arriving at your door." },
              { title: "Community", desc: "A definitive percentage of every purchase goes directly into artisan welfare, healthcare, and education programs." }
            ].map((value, idx) => (
              <div key={idx} className="border-t border-border pt-6 space-y-3">
                <span className="text-xs tracking-wider text-primary block font-medium">0{idx + 1}</span>
                <h3 className="font-display text-lg text-foreground font-medium">{value.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-light">{value.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. Our Journey */}
      <section className="py-20 bg-soft border-y border-border/60">
        <Container className="max-w-3xl">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl text-foreground font-light tracking-wide">Our Journey</h2>
          </div>

          <div className="space-y-12 relative before:absolute before:inset-0 before:left-4 md:before:left-1/2 before:w-[1px] before:bg-border">
            {/* Milestone 1 */}
            <div className="relative flex flex-col md:flex-row md:justify-between items-start md:items-center pl-10 md:pl-0">
              <div className="absolute left-4 md:left-1/2 w-2 h-2 rounded-full bg-primary transform -translate-x-[3.5px]" />
              <div className="md:w-[45%] md:text-right md:pr-8">
                <span className="font-display italic text-lg text-primary block mb-1">The Spark</span>
                <p className="text-sm text-muted-foreground font-light">
                  Rihla Fashions began its journey in Surat, Gujarat — the historic textile capital of India. What started as a local project to protect and sustain independent weavers quickly grew wings.
                </p>
              </div>
              <div className="hidden md:block md:w-[45%]" />
            </div>

            {/* Milestone 2 */}
            <div className="relative flex flex-col md:flex-row md:justify-between items-start md:items-center pl-10 md:pl-0">
              <div className="absolute left-4 md:left-1/2 w-2 h-2 rounded-full bg-primary transform -translate-x-[3.5px]" />
              <div className="hidden md:block md:w-[45%]" />
              <div className="md:w-[45%] md:pl-8">
                <span className="font-display italic text-lg text-primary block mb-1">Digital Evolution</span>
                <p className="text-sm text-muted-foreground font-light">
                  Expanding beyond regional storefronts, we built an elegant curated online platform to showcase the finest hand-woven modern silhouettes directly to global collectors and connoisseurs.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 6. Why Choose Rihla Fashions */}
      <section className="py-20 md:py-28 bg-background">
        <Container>
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="font-display text-3xl text-foreground tracking-wide font-light">The Atelier Standards</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-12 gap-x-8 text-center">
            {[
              { label: "Premium Fabrics", sub: "Handloomed Silks & Organic Cottons" },
              { label: "Expert Craftsmanship", sub: "Master Artisan Weaving" },
              { label: "Trusted Quality", sub: "Rigorous Piece-by-Piece Verification" },
              { label: "Secure Payments", sub: "Fully Encrypted Global Gateway" },
              { label: "Fast Global Delivery", sub: "Premium Reliable Logistics Couriers" },
              { label: "Conscious Returns", sub: "Seamless 14-day Window" }
            ].map((feature, idx) => (
              <div key={idx} className="space-y-1">
                <h4 className="font-display text-base md:text-lg text-foreground font-normal">{feature.label}</h4>
                <p className="text-xs text-muted-foreground font-light tracking-wide">{feature.sub}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. Call To Action (CTA) */}
      <section className="bg-foreground text-background py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-cover bg-center bg-[url('https://images.unsplash.com/photo-1524282745852-a463fa495977?auto=format&fit=crop&q=80&w=1200')]" />
        <Container className="relative z-10 max-w-xl space-y-6">
          <h2 className="font-display text-3xl md:text-4xl font-light tracking-wide">Experience the Heritage</h2>
          <p className="text-sm text-background/50 font-light leading-relaxed max-w-md mx-auto">
            Discover intentional fashion that balances historical artisan artistry with sophisticated everyday modern luxury.
          </p>
          <div className="pt-4">
            <Link 
              href="/shop" 
              className="inline-block bg-background text-foreground text-xs tracking-widest uppercase px-8 py-3.5 hover:bg-background/80 transition-colors duration-300 font-medium"
            >
              Shop the Collection
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}