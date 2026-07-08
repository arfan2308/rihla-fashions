"use client";

import React from "react";
import { motion } from "framer-motion";
import { Truck, RotateCcw, ShieldCheck, Award } from "lucide-react";

const items = [
  { icon: Truck, label: "Free Shipping", desc: "Complimentary delivery above ₹999" },
  { icon: RotateCcw, label: "Easy Returns", desc: "7-day seamless luxury returns" },
  { icon: ShieldCheck, label: "Secure Payments", desc: "Encrypted checkout guarantee" },
  { icon: Award, label: "Premium Quality", desc: "Certified pure authentic weaves" },
];

export default function TrustBar() {
  return (
    <div className="w-full bg-soft border-b border-border py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
          {items.map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05, duration: 0.5 }}
              className="flex items-center gap-3.5 group cursor-default justify-center lg:justify-start"
            >
              <div className="p-2 bg-background rounded-full border border-border shadow-xs text-primary transition-transform duration-300 group-hover:scale-110">
                <item.icon className="h-4 w-4 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wider text-foreground">{item.label}</h4>
                <p className="text-[11px] text-muted-foreground font-light tracking-wide mt-0.5">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}