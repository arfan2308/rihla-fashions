"use client";

import React, { useState } from "react";

export default function EditorialNewsletter() {
  const [email, setEmail] = useState("");
  
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    // Integrated backend submission hooks go here
    console.log("Subscribed:", email);
  };

  return (
    <section className="w-full bg-foreground text-background py-16 border-t border-border">
      <div className="max-w-2xl mx-auto text-center px-4 space-y-4">
        <h2 className="text-2xl font-display tracking-widest uppercase text-background">
          Join The Rihla Fashion Community
        </h2>
        <p className="text-xs text-background/60 font-light tracking-wide max-w-md mx-auto leading-relaxed">
          Gain first access privileges to limited luxury drops, styling masterclasses, and curated private collection previews.
        </p>
        
        <form 
          onSubmit={handleSubscribe} 
          className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="w-full bg-foreground/80 border border-border px-4 py-3 text-xs tracking-wider text-background placeholder:text-background/40 rounded-md focus:outline-none focus:border-primary transition-colors duration-300"
            required
          />
          <button
            type="submit"
            className="w-full sm:w-auto bg-background text-foreground text-[10px] font-medium uppercase tracking-[0.2em] px-8 py-3.5 border border-background hover:bg-transparent hover:text-background transition-all duration-300 shrink-0 rounded-md"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}