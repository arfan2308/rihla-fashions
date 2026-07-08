import type { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";

// Base architectural layout structural shells from your storefront package
import Header from "@/components/layout/Header"; 
import Footer from "@/components/layout/Footer"; 
import Container from "@/components/layout/Container";
import { Sparkles, ShoppingBag, Eye, Heart } from "lucide-react";

export const metadata: Metadata = {
  title: "Create Account",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col antialiased selection:bg-primary/10">
      
      {/* Real Native Storefront Header */}
      <Header />

      {/* Main E-commerce Editorial Workspace Area */}
      <main className="flex-1 bg-soft/50 py-16 sm:py-24 flex items-center">
        {/* Balanced wide container matching the premium login framework layout */}
        <Container className="max-w-6xl mx-auto px-6 w-full">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            {/* LEFT COLUMN: Premium Fashion Brand Value Proposition Block (6 Columns) */}
            <div className="hidden md:flex md:col-span-6 flex-col space-y-10 text-left pr-4 lg:pr-12 animate-fade-in">
              <div className="space-y-4">
                <span className="text-[10px] font-medium tracking-[0.3em] uppercase text-muted-foreground block">
                  The Rihla Fashion Collective
                </span>
                <h3 className="text-3xl font-light tracking-tight text-foreground font-display leading-tight">
                  Begin Your Sartorial Journey
                </h3>
                <p className="text-sm text-muted-foreground font-light leading-relaxed max-w-md">
                  Join our exclusive community to personalize your premium ethnic selections, archive custom orders, and unlock signature membership privileges.
                </p>
              </div>

              {/* Minimal Luxury Benefits Ecosystem Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-4 border-t border-border">
                {[
                  { title: "Exclusive New Arrivals", desc: "Priority allocation for signature capsule items", icon: Sparkles },
                  { title: "Tailored Curation Drop", desc: "Wishlist your favorites for future reviews", icon: Heart },
                  { title: "Fast & Secure Checkout", desc: "Saved execution configurations for fluid shopping", icon: ShoppingBag },
                  { title: "Atelier Insights", desc: "Private access behind craft manufacturing cycles", icon: Eye }
                ].map((benefit, idx) => (
                  <div key={idx} className="flex items-start space-x-3.5">
                    <div className="w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center mt-0.5 shrink-0">
                      <benefit.icon className="w-2.5 h-2.5 stroke-[1.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-medium text-foreground tracking-wide">{benefit.title}</h4>
                      <p className="text-[11px] text-muted-foreground font-light leading-snug">{benefit.desc}</p>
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
                  Create Your Account
                </h2>
                <p className="text-xs text-muted-foreground font-light tracking-wide leading-relaxed">
                  Sign up to save your favourite styles, track your orders, and enjoy a faster checkout experience.
                </p>
              </div>

              {/* 
                CRITICAL VISUAL FIX: Removed secondary border/card wrappers from this container layout.
                This ensures RegisterForm functions cleanly as the unified primary block component,
                preventing double-box shadows or heavy padding overlaps perfectly.
              */}
              <div className="w-full mix-blend-normal">
                <RegisterForm />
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