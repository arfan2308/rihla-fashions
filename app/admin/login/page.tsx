import type { Metadata } from "next";
import AdminLoginForm from "@/components/auth/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In | Rihla Fashion",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-foreground flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-normal text-background tracking-[0.15em]">Rihla Fashion</h1>
          <p className="text-xs text-background/50 mt-1.5 uppercase tracking-widest">Admin Panel</p>
        </div>
        <div className="bg-background/5 border border-border rounded-lg p-8">
          <h2 className="font-display text-lg font-normal text-background text-center mb-6">
            Sign in to admin
          </h2>
          <AdminLoginForm />
        </div>
      </div>
    </div>
  );
}
