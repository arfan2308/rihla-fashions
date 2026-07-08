"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { MapPin, AlertCircle, CreditCard, LogIn, UserPlus, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { useAuth } from "@/features/auth/useAuth";
import { useCart } from "@/features/cart/useCart";
import { useCheckout } from "@/features/checkout/useCheckout";
import { useAddresses } from "@/hooks/useAddresses";
import { useRazorpay } from "@/features/checkout/useRazorpay";
import Container from "@/components/layout/Container";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AddressSelector from "@/components/checkout/AddressSelector";
import OrderReviewSummary from "@/components/checkout/OrderReviewSummary";
import type { Address } from "@/hooks/useAddresses";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function SelectedAddressCard({ address }: { address: Address }) {
  return (
    <div className="rounded-xs border border-border bg-soft/50 p-5 text-xs space-y-1 relative overflow-hidden transition-all duration-300">
      <div className="flex items-center gap-2 mb-3 border-b border-border/60 pb-2">
        <MapPin className="h-3.5 w-3.5 text-muted-foreground stroke-[1.5]" />
        <span className="font-medium text-foreground uppercase tracking-wider">{address.name}</span>
        {address.label && (
          <span className="ml-auto rounded-full bg-foreground px-2 py-0.5 text-[9px] font-medium tracking-widest text-background uppercase">{address.label}</span>
        )}
      </div>
      <p className="text-muted-foreground font-medium tracking-wide">{address.phone}</p>
      <p className="text-foreground font-light leading-relaxed">{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
      <p className="text-foreground font-light">{address.city}, {address.state} — <span className="font-medium">{address.pincode}</span></p>
      <p className="text-muted-foreground font-light text-[10px] uppercase tracking-widest pt-1">{address.country}</p>
    </div>
  );
}

function InlineAuth({ onDone }: { onDone: () => void }) {
  const { login, refreshAuth } = useAuth();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await login(form.email, form.password, "/checkout");
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally { setBusy(false); }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    if (form.password !== form.confirmPassword) { setError("Passwords do not match"); setBusy(false); return; }
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone || undefined, password: form.password, confirmPassword: form.confirmPassword }),
      });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Registration failed");
      await login(form.email, form.password, "/checkout");
      await refreshAuth();
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="rounded-xs border border-border bg-background p-6 sm:p-8 space-y-6 shadow-sm transition-all duration-500">
      <div className="text-center space-y-1">
        <p className="font-display text-lg text-foreground tracking-wide">Identification Profile</p>
        <p className="text-xs text-muted-foreground font-light">Please sign in or construct a profile to validate your curation.</p>
      </div>

      <div className="flex border-b border-border">
        <button type="button" onClick={() => setTab("login")}
          className={`flex-1 pb-3 text-xs font-medium tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-center gap-2 border-b ${tab === "login" ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
          <LogIn className="h-3 w-3" /> Sign In
        </button>
        <button type="button" onClick={() => setTab("register")}
          className={`flex-1 pb-3 text-xs font-medium tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-center gap-2 border-b ${tab === "register" ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
          <UserPlus className="h-3 w-3" /> Register
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xs border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive animate-fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 stroke-[1.5]" /> <span>{error}</span>
        </div>
      )}

      {tab === "login" ? (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="co-email" className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Email Address</Label>
            <Input id="co-email" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="name@domain.com" className="rounded-xs border-border placeholder:text-muted-foreground/50 font-light focus-visible:ring-foreground" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="co-password" className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Security Password</Label>
            <Input id="co-password" name="password" type="password" value={form.password} onChange={handleChange} required placeholder="••••••••" className="rounded-xs border-border placeholder:text-muted-foreground/50 focus-visible:ring-foreground" />
          </div>
          <Button type="submit" className="w-full bg-foreground text-background rounded-xs text-xs tracking-[0.2em] uppercase py-6 transition-all duration-300 hover:bg-foreground/90" disabled={busy}>
            {busy ? "Authorizing Security…" : "Access Wallet & Continue"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4 className=max-h-[420px] overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <Label htmlFor="co-name" className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Full Signature Name</Label>
            <Input id="co-name" name="name" type="text" value={form.name} onChange={handleChange} required placeholder="Your registered name" className="rounded-xs border-border placeholder:text-muted-foreground/50 font-light focus-visible:ring-foreground" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="co-reg-email" className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Email Address</Label>
            <Input id="co-reg-email" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="name@domain.com" className="rounded-xs border-border placeholder:text-muted-foreground/50 font-light focus-visible:ring-foreground" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="co-phone" className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Mobile Network Contact</Label>
            <Input id="co-phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 00000 00000" className="rounded-xs border-border placeholder:text-muted-foreground/50 font-light focus-visible:ring-foreground" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="co-reg-password" className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Create Password</Label>
            <Input id="co-reg-password" name="password" type="password" value={form.password} onChange={handleChange} required placeholder="Alphanumeric securely coded" className="rounded-xs border-border placeholder:text-muted-foreground/50 font-light focus-visible:ring-foreground" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="co-confirm" className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Re-verify Password</Label>
            <Input id="co-confirm" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required placeholder="Match exact credentials" className="rounded-xs border-border placeholder:text-muted-foreground/50 font-light focus-visible:ring-foreground" />
          </div>
          <Button type="submit" className="w-full bg-foreground text-background rounded-xs text-xs tracking-[0.2em] uppercase py-6 transition-all duration-300 hover:bg-foreground/90" disabled={busy}>
            {busy ? "Registering Profile…" : "Instantiate Vault Profile"}
          </Button>
        </form>
      )}
    </div>
  );
}

export default function CheckoutClient() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { items, subtotal, loading: cartLoading } = useCart();
  const { addresses, loading: addrLoading, create: createAddress, refresh: refreshAddresses } = useAddresses();
  const checkout = useCheckout();
  const razorpay = useRazorpay();
  const [authDone, setAuthDone] = useState(false);

  useEffect(() => {
    if (!authLoading && !cartLoading && user && items.length === 0) {
      router.replace("/cart");
    }
  }, [authLoading, cartLoading, user, items.length, router]);

  const cartLoading_ = authLoading || cartLoading;
  if (cartLoading_) {
    return (
      <div className="w-full py-36 flex flex-col items-center justify-center space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground animate-pulse">
          Securing Gateway Tunnel...
        </p>
      </div>
    );
  }

  const needsAuth = !user;
  const selectedAddress = addresses.find((a) => a.id === checkout.selectedAddressId);
  const activeStep = needsAuth && !authDone ? 0 : checkout.step;

  async function handleAddAddress(data: Partial<Address>) {
    await createAddress(data);
    await refreshAddresses();
  }

  function handlePayNow() {
    if (!checkout.selectedAddressId || !user) return;
    void razorpay.openCheckout({
      addressId: checkout.selectedAddressId,
      couponCode: checkout.coupon.applied?.code ?? null,
      userName: user.name ?? "",
      userEmail: user.email,
      userPhone: selectedAddress?.phone,
    });
  }

  return (
    <div className="bg-background min-h-screen selection:bg-primary/10 pb-28">
      
      {/* 1. Premium Architecture Luxury Title Banner */}
      <div className="border-b border-border bg-soft/50">
        <Container className="py-10 max-w-7xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-muted-foreground text-[10px] font-medium tracking-[0.3em] uppercase">
            <ShieldCheck className="w-3.5 h-3.5 text-foreground stroke-[1.2]" /> Secured Payment Node
          </div>
          <h1 className="text-3xl font-light tracking-tight font-display text-foreground">
            Secure Checkout
          </h1>
          <p className="text-xs text-muted-foreground font-light max-w-xs mx-auto">
            Complete your master transaction validation via verified bank channels.
          </p>
        </Container>
      </div>

      <Container className="max-w-7xl mx-auto pt-10 px-4 sm:px-6 lg:px-8">
        
        {/* 2. Custom Minimalist Fine Line Progress Track */}
        <div className="max-w-xl mx-auto mb-14">
          <div className="relative flex items-center justify-between w-full">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[1px] bg-border z-0" />
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[1px] bg-foreground transition-all duration-500 ease-in-out z-0" 
              style={{ width: `${activeStep === 0 ? 0 : activeStep === 1 ? 50 : 100}%` }}
            />
            
            {[
              { label: "Profile Access", stepNum: 0 },
              { label: "Fulfillment Place", stepNum: 1 },
              { label: "Review & Settle", stepNum: 2 }
            ].map((node) => {
              const isCompleted = activeStep > node.stepNum;
              const isActive = activeStep === node.stepNum;
              return (
                <div key={node.stepNum} className="relative z-10 flex flex-col items-center space-y-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-medium transition-all duration-500 border ${
                    isActive ? "bg-foreground border-foreground text-background shadow-xs" : isCompleted ? "bg-background border-foreground text-foreground" : "bg-background border-border text-muted-foreground/50"
                  }`}>
                    {node.stepNum + 1}
                  </div>
                  <span className={`text-[9px] uppercase tracking-widest font-medium transition-colors duration-300 ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                    {node.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Global Transaction Diagnostics Banner */}
        {(checkout.error || razorpay.error) && (
          <div className="mb-8 max-w-4xl mx-auto flex items-start gap-3 rounded-xs border border-destructive/20 bg-destructive/5 px-5 py-4 animate-fade-in">
            <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0 stroke-[1.5]" />
            <div className="space-y-0.5">
              <span className="text-[10px] font-medium tracking-wider uppercase text-destructive block">Gateway Disruption Status</span>
              <p className="text-xs text-destructive font-light">{checkout.error ?? razorpay.error}</p>
            </div>
          </div>
        )}

        {/* 3. Global Dynamic Multi-Column Workspace Allocation Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
          
          {/* Left Split Panel Component Module Workspace */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            
            {/* Step 0 Check: Authentication Guard Module */}
            {needsAuth && !authDone && (
              <div className="animate-fade-in">
                <InlineAuth onDone={() => setAuthDone(true)} />
              </div>
            )}

            {/* Step 1 Check: Address Architecture Collection Panel */}
            {!needsAuth && checkout.step === 1 && (
              <div className="space-y-6 animate-fade-in bg-background border border-border p-6 sm:p-8 rounded-xs shadow-sm">
                <div className="border-b border-border pb-4">
                  <h2 className="text-sm font-medium tracking-wide text-foreground font-display">Delivery Manifest Location</h2>
                  <p className="text-xs text-muted-foreground font-light">Determine the permanent postal entry mapping for this dynamic transit update.</p>
                </div>

                {addrLoading ? (
                  <div className="flex justify-center py-12"><LoadingSpinner size="md" /></div>
                ) : (
                  <div className="[&_.address-card-wrap]:border-border [&_.address-card-active]:border-foreground [&_button]:rounded-xs">
                    <AddressSelector
                      addresses={addresses}
                      selectedId={checkout.selectedAddressId}
                      onSelect={(id) => { checkout.setSelectedAddressId(id); checkout.clearError(); }}
                      onAdd={handleAddAddress}
                    />
                  </div>
                )}

                <div className="flex justify-end pt-4 border-t border-border">
                  <Button size="lg" onClick={checkout.continueToReview} disabled={!checkout.selectedAddressId} className="bg-foreground hover:bg-foreground/90 text-background text-xs tracking-widest uppercase py-6 px-8 rounded-xs transition-colors duration-300 disabled:opacity-30">
                    Proceed To Payment
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2 Check: Final Audit + Verification Panel */}
            {!needsAuth && checkout.step === 2 && (
              <div className="space-y-6 animate-fade-in bg-background border border-border p-6 sm:p-8 rounded-xs shadow-sm">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h2 className="text-sm font-medium tracking-wide text-foreground font-display">Final Verification Audit</h2>
                    <p className="text-xs text-muted-foreground font-light">Re-evaluate address layout variables before initializing bank routing.</p>
                  </div>
                  <button type="button" onClick={() => checkout.goToStep(1)} className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors">
                    Edit Destination
                  </button>
                </div>

                {selectedAddress && <SelectedAddressCard address={selectedAddress} />}

                {/* Secure Operational Settlement Notification Area */}
                <div className="rounded-xs border border-border bg-soft/50 p-6 space-y-4">
                  <p className="text-[10px] text-muted-foreground tracking-wide font-light uppercase text-center">
                    Secure Processing Encrypted via Razorpay Bankways Network
                  </p>
                  <div className="flex gap-4 justify-end items-center pt-2">
                    <Button variant="outline" onClick={() => checkout.goToStep(1)} disabled={razorpay.loading} className="border-border text-muted-foreground rounded-xs text-xs tracking-widest uppercase px-6">
                      Back
                    </Button>
                    <Button size="lg" onClick={handlePayNow} disabled={razorpay.loading} className="bg-foreground hover:bg-foreground/90 text-background rounded-xs text-xs tracking-[0.15em] uppercase py-6 px-8 min-w-[200px] gap-2 transition-all duration-300">
                      <CreditCard className="h-3.5 w-3.5 stroke-[1.5]" />
                      {razorpay.loading ? "Opening Payment Interconnect…" : `Pay ${fmt.format(subtotal - (checkout.coupon.applied?.discount ?? 0))}`}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Split Panel Container Module Workspace: Fixed Sticky Order Manifest Summary Panel */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6 space-y-6">
            <div className="rounded-xs border border-border bg-background p-6 shadow-sm [&_.summary-row]:text-xs [&_.summary-total]:font-display [&_input]:rounded-xs [&_button]:rounded-xs">
              <div className="text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground block mb-4 border-b border-border pb-2">
                Curation Breakdown
              </div>
              <OrderReviewSummary items={items} subtotal={subtotal} coupon={checkout.coupon} />
            </div>

            {/* Global Trust Badging Presentation Grouping Panel */}
            <div className="rounded-xs border border-border p-5 space-y-4 bg-soft/30">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-muted-foreground shrink-0 stroke-[1.2] mt-0.5" />
                <div className="space-y-0.5">
                  <h4 className="text-[10px] font-medium uppercase tracking-wider text-foreground">End-To-End Security</h4>
                  <p className="text-[11px] text-muted-foreground font-light leading-relaxed">256-bit automated encryption guards financial metadata transmission securely.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-border/60 pt-3">
                <Truck className="w-4 h-4 text-muted-foreground shrink-0 stroke-[1.2] mt-0.5" />
                <div className="space-y-0.5">
                  <h4 className="text-[10px] font-medium uppercase tracking-wider text-foreground">Priority Dispatch Delivery</h4>
                  <p className="text-[11px] text-muted-foreground font-light leading-relaxed">Each item undergoes structural validation and priority white-glove courier dispatching.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-border/60 pt-3">
                <RotateCcw className="w-4 h-4 text-muted-foreground shrink-0 stroke-[1.2] mt-0.5" />
                <div className="space-y-0.5">
                  <h4 className="text-[10px] font-medium uppercase tracking-wider text-foreground">Fluid Complementary Returns</h4>
                  <p className="text-[11px] text-muted-foreground font-light leading-relaxed">Enjoy simple return configurations via single-click dashboard dispatch management anytime.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </Container>

      {/* Load Razorpay script with afterInteractive strategy */}
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => {
          console.log('[Razorpay] Script loaded successfully');
        }}
        onError={() => {
          console.error('[Razorpay] Failed to load script');
        }}
      />
    </div>
  );
}