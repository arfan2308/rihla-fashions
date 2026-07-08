import type { Metadata } from "next";
import { Suspense } from "react";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <>
      <h2 style={{ margin: "0 0 8px", fontSize: "22px", fontWeight: 600, color: "#111827", textAlign: "center" }}>
        Set new password
      </h2>
      <p style={{ margin: "0 0 24px", fontSize: "14px", color: "#6b7280", textAlign: "center" }}>
        Choose a strong password for your account.
      </p>
      <Suspense fallback={<p style={{ textAlign: "center", color: "#6b7280" }}>Loading…</p>}>
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}
