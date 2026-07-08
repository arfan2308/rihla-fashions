import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <>
      <h2 className="font-display text-2xl font-normal tracking-tight text-foreground text-center mb-2">
        Forgot your password?
      </h2>
      <p className="text-sm text-muted-foreground font-light text-center mb-6 leading-relaxed">
        Enter your email and we&apos;ll send a reset link.
      </p>
      <ForgotPasswordForm />
    </>
  );
}
