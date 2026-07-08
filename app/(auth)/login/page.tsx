import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";

// Base architectural layout structural shells from your storefront package
import Header from "@/components/layout/Header"; 
import Footer from "@/components/layout/Footer"; 
import Container from "@/components/layout/Container";
import { ShieldCheck, Truck, RotateCcw, Heart } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ redirectTo?: string; registered?: string }> 
}) {
  const { redirectTo, registered } = await searchParams;

  return (
    <div className="min-h-screen bg-background flex flex-col antialiased selection:bg-primary/10">
      
      {/* Real Native Storefront Header */}
      <Header />

      {/* Main E-commerce Editorial Workspace Area */}
      <main className="flex-1 bg-soft/50 py-16 sm:py-24 flex items-center">
        {/* Slightly wider container (around 1150px) for premium generous whitespace */}
        <Container className="max-w-6xl mx-auto px-6 w-full">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            {/* LEFT COLUMN: Expanded Premium Fashion Brand Value Proposition Block (6 Columns) */}
            <div className="hidden md:flex md:col-span-6 flex-col space-y-10 text-left pr-4 lg:pr-12 animate-fade-in">
              <div className="space-y-4">
                <span className="text-[10px] font-medium tracking-[0.3em] uppercase text-muted-foreground block">
                  The Atelier Experience
                </span>
                <h3 className="text-3xl font-light tracking-tight text-foreground font-display leading-tight">
                  Elevate Your Personal Wardrobe
                </h3>
                <p className="text-sm text-muted-foreground font-light leading-relaxed max-w-md">
                  Log in to gain exclusive access to your personalized digital curation, ancestral craft history tracking, and dynamic order tracking management panels.
                </p>
              </div>

              {/* Minimal Luxury Benefit Records */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-4 border-t border-border">
                {[
                  { title: "Premium Quality Clothing", desc: "Handcrafted natural fiber fabrics", icon: Heart },
                  { title: "Complimentary Delivery", desc: "Premium priority logistics system", icon: Truck },
                  { title: "Secured Transactions", desc: "Fully encrypted transaction layer", icon: ShieldCheck },
                  { title: "Seamless Returns", desc: "Complimentary 14-day direct allocation collections", icon: RotateCcw }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-3.5">
                    <div className="w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center mt-0.5 shrink-0">
                      <item.icon className="w-2.5 h-2.5 stroke-[1.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-medium text-foreground tracking-wide">{item.title}</h4>
                      <p className="text-[11px] text-muted-foreground font-light leading-snug">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN: Natural Identity Platform Interface (6 Columns) */}
            <div className="col-span-1 md:col-span-6 w-full max-w-md mx-auto md:mx-0 space-y-8 animate-fade-in [animation-delay:150ms]">
              
              {/* Shopping Context Editorial Hero */}
              <div className="space-y-2 text-center md:text-left">
                <h2 className="text-3xl font-light tracking-tight text-foreground font-display">
                  Good to See You Again
                </h2>
                <p className="text-xs text-muted-foreground font-light tracking-wide leading-relaxed">
                  Log in to access your account parameters, historical orders, and active luxury wishlist seamlessly.
                </p>
              </div>

              {/* Premium Luxury Profile Creation Verification Banner */}
              {registered === "1" && (
                <div className="rounded-md border border-border bg-background p-4 text-left shadow-sm border-l-foreground border-l-2 transition-all duration-300">
                  <div className="flex items-start space-x-3">
                    <div className="w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center mt-0.5 shrink-0">
                      <span className="text-[8px]">✓</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-medium tracking-wider text-foreground uppercase block">
                        Account Verified
                      </span>
                      <p className="text-xs text-muted-foreground font-light leading-relaxed">
                        Your profile has been generated securely. Please authenticate below to continue shopping your favourite styles.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 
                CRITICAL FIX: Removed nested-card classes from this outer container wrapper. 
                This layout allows LoginForm to serve as the unified singular interface card naturally, 
                eliminating duplicate backgrounds, borders, padding, and drop shadows completely.
              */}
              <div className="w-full mix-blend-normal">
                <LoginForm redirectTo={redirectTo ?? "/"} />
              </div>

            </div>

          </div>

        </Container>
      </main>

      {/* Real Native Storefront Footer */}
      <Footer />

    </div>
  );
}