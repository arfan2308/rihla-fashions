import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Package, Sparkles, Shirt, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import Container from "@/components/layout/Container";

export const metadata: Metadata = {
  title: "Order Confirmed — Rihla Fashion",
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ orderId?: string }>;
}

export default async function OrderSuccessPage({ searchParams }: Props) {
  const { orderId } = await searchParams;

  return (
    <div className="bg-soft/40 min-h-[90vh] flex items-center justify-center py-12 sm:py-20 selection:bg-primary/10">
      <Container className="max-w-2xl text-center px-4 sm:px-6">
        
        {/* Main Fashion-Focused Editorial Card */}
        <div className="bg-background border border-border/70 p-6 sm:p-14 rounded-xs shadow-sm space-y-12 transition-all duration-500 animate-fade-in relative overflow-hidden">
          
          {/* Subtle architectural accent: top color band simulating raw canvas */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-foreground" />

          {/* 1. Luxury Fashion Confirmation Hero */}
          <div className="flex flex-col items-center space-y-6">
            <div className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16">
              {/* Soft, minimal luxury aura rings */}
              <div className="absolute inset-0 border border-border rounded-full scale-125 animate-pulse" />
              <div className="w-full h-full rounded-full bg-soft border border-border flex items-center justify-center text-foreground">
                <CheckCircle2 className="h-6 w-6 stroke-[1.2]" />
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-foreground font-display leading-tight">
                Your Order is Confirmed
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground font-light tracking-wide max-w-md mx-auto leading-relaxed">
                Thank you for shopping with <span className="font-medium text-foreground tracking-widest">Rihla Fashion</span>. We are carefully preparing your selected pieces to ensure they meet our highest standards of craftsmanship.
              </p>
            </div>
          </div>

          {/* 2. Premium Order Details Card Layout */}
          {orderId && (
            <div className="rounded-xs border border-border bg-soft/40 p-6 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-border/60 transition-all duration-300">
              <div className="space-y-1">
                <span className="text-[9px] font-medium tracking-[0.2em] uppercase text-muted-foreground block">
                  Order Identifier
                </span>
                <p className="font-mono text-xs text-foreground font-medium tracking-tight break-all select-all selection:bg-primary/20">
                  {orderId}
                </p>
              </div>
              <div className="space-y-1 pt-3 sm:pt-0 sm:pl-6">
                <span className="text-[9px] font-medium tracking-[0.2em] uppercase text-muted-foreground block">
                  Estimated Allocation
                </span>
                <p className="text-xs text-foreground font-light tracking-wide">
                  Processing via Priority Courier
                </p>
              </div>
            </div>
          )}

          {/* 3. Luxury "What Happens Next" Atelier Timeline */}
          <div className="border-t border-border/80 pt-10 space-y-6 text-left">
            <span className="text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground block text-center">
              The Journey of Your Order
            </span>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2 relative pt-2">
              {/* Visual connection track line for desktop viewports */}
              <div className="absolute top-[14px] left-[12%] right-[12%] h-[1px] bg-border z-0 hidden sm:block" />
              
              {[
                { title: "Confirmed", desc: "Sartorial queue active", icon: CheckCircle2, active: true },
                { title: "Processing", desc: "Artisan preparation", icon: Shirt, active: false },
                { title: "Shipped", desc: "Structural appraisal", icon: Sparkles, active: false },
                { title: "Delivered", desc: "White-glove transit", icon: Package, active: false },
              ].map((milestone, idx) => (
                <div key={idx} className="flex sm:flex-col items-center sm:text-center space-x-4 sm:space-x-0 sm:space-y-3 relative z-10 bg-background sm:bg-transparent p-2 sm:p-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-500 border ${
                    milestone.active 
                      ? "bg-foreground border-foreground text-background shadow-xs" 
                      : "bg-background border-border text-muted-foreground/50"
                  }`}>
                    <milestone.icon className="w-3.5 h-3.5 stroke-[1.2]" />
                  </div>
                  <div className="space-y-0.5 text-left sm:text-center">
                    <p className={`text-[10px] font-medium uppercase tracking-wider ${milestone.active ? "text-foreground" : "text-muted-foreground"}`}>
                      {milestone.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground font-light leading-none">
                      {milestone.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Luxury Experience Continuing Call-To-Action Track */}
          <div className="flex flex-col sm:flex-row gap-3 w-full border-t border-border pt-8">
            {orderId && (
              <Button asChild className="flex-1 bg-foreground hover:bg-foreground/90 text-background text-xs tracking-[0.2em] uppercase py-6 rounded-xs transition-colors duration-300 gap-2">
                <Link href={`/account/orders`}>
                  <Shirt className="h-3.5 w-3.5 stroke-[1.5]" />
                  Review Wardrobe Orders
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="flex-1 border-border text-muted-foreground hover:bg-soft text-xs tracking-[0.2em] uppercase py-6 rounded-xs transition-colors duration-300 gap-2">
              <Link href="/">
                <Compass className="h-3.5 w-3.5 stroke-[1.5]" />
                Continue Exploration
              </Link>
            </Button>
          </div>

        </div>
      </Container>
    </div>
  );
}