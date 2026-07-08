"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ContactFields {
  name: string; email: string; phone: string; subject: string; message: string;
}

const empty: ContactFields = { name: "", email: "", phone: "", subject: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState<ContactFields>(empty);
  const [errors, setErrors] = useState<Partial<ContactFields>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  function set(field: keyof ContactFields, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field]; return n; });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, phone: form.phone || undefined, subject: form.subject || undefined }),
      });
      const data = await res.json() as { success: boolean; error?: string; issues?: { fieldErrors: Record<string, string[]> } };
      if (!res.ok || !data.success) {
        if (data.issues?.fieldErrors) {
          const e: Partial<ContactFields> = {};
          for (const [k, v] of Object.entries(data.issues.fieldErrors)) {
            (e as Record<string, string>)[k] = v[0] ?? "";
          }
          setErrors(e);
        }
        throw new Error(data.error ?? "Failed to send");
      }
      setSuccess(true);
      setForm(empty);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <CheckCircle2 className="h-12 w-12 text-success" />
        <div className="space-y-1">
          <p className="text-lg font-semibold text-foreground">Message Sent!</p>
          <p className="text-sm text-muted-foreground">We&apos;ll get back to you within 1–2 business days.</p>
        </div>
        <Button variant="outline" onClick={() => setSuccess(false)}>Send Another</Button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
      {serverError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2 text-sm text-destructive">{serverError}</p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="cf-name">Name <span className="text-destructive">*</span></Label>
          <Input id="cf-name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cf-email">Email <span className="text-destructive">*</span></Label>
          <Input id="cf-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="cf-phone">Phone <span className="text-xs text-muted-foreground">(optional)</span></Label>
          <Input id="cf-phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98765 43210" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cf-subject">Subject <span className="text-xs text-muted-foreground">(optional)</span></Label>
          <Input id="cf-subject" value={form.subject} onChange={(e) => set("subject", e.target.value)} placeholder="How can we help?" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cf-message">Message <span className="text-destructive">*</span></Label>
        <Textarea
          id="cf-message"
          rows={5}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder="Tell us more…"
        />
        {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
      </div>

      <Button type="submit" size="lg" className="w-full gap-2" disabled={submitting}>
        <Send className="h-4 w-4" />
        {submitting ? "Sending…" : "Send Message"}
      </Button>
    </form>
  );
}
