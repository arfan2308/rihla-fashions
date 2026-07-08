import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search, ArrowLeft } from "lucide-react";

// Base architectural layout structural shells from your storefront package
import Header from "@/components/layout/Header"; 
import Footer from "@/components/layout/Footer"; 
import Container from "@/components/layout/Container";

export const metadata: Metadata = {
  title: "Page Not Found — Rihla Fashion",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col antialiased selection:bg-primary/10">
      
      {/* Real Native Storefront Header */}
      <Header />

      {/* Main E-commerce Editorial Workspace Area */}
      <main className="flex-1 bg-soft/30 flex items-center justify-center py-20 sm:py-32">
        <Container className="max-w-xl mx-auto px-6 w-full text-center space-y-10 animate-fade-in">
          
          {/* Subtle brand identifier accent instead of an intrusive geometric block */}
          <div className="space-y-3">
            <span className="font-mono text-xs font-medium tracking-[0.4em] text-muted-foreground uppercase block">
              Error Profile / 404
            </span>
            <h1 className="text-4xl sm:text-5xl font-light tracking-tight text-foreground font-display leading-tight">
              Lost Concept
            </h1>
            <p className="text-sm text-muted-foreground font-light leading-relaxed max-w-sm mx-auto">
              The page or capsule collection you are seeking has either been archive-moved, re-allocated, or does not exist within our active system parameters.
            </p>
          </div>

          {/* Centralized Action Navigation Panel - Flat Editorial Styling */}
          <div className="max-w-xs mx-auto flex flex-col gap-3 pt-4">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xs bg-foreground text-background text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors duration-300 shadow-xs"
            >
              <Home className="h-3.5 w-3.5 stroke-[1.5]" />
              Return to Homepage
            </Link>
            
            <Link
              href="/search"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xs border border-border bg-background text-muted-foreground text-xs tracking-[0.2em] uppercase hover:bg-soft transition-colors duration-300"
            >
              <Search className="h-3.5 w-3.5 stroke-[1.5]" />
              Explore Curation
            </Link>
          </div>

          {/* Low-priority structural loop bypass back link */}
          <div className="pt-2 animate-fade-in [animation-delay:150ms]">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors duration-300"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
              Go Back Home
            </Link>
          </div>

        </Container>
      </main>

      {/* Real Native Storefront Footer */}
      <Footer />

    </div>
  );
}