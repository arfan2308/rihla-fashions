import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { AuthProvider } from "@/features/auth/AuthProvider";
import ToastProvider from "@/components/common/Toast";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Rihla Fashion — Premium Fashion Store",
    template: "%s | Rihla Fashion",
  },
  description:
    "Shop premium ethnic wear for women — sarees, kurtis, lehengas, and more. Free shipping on orders above ₹999.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://rihlafashion.com"
  ),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Rihla Fashion",
    title: "Rihla Fashion — Premium Fashion Store",
    description:
      "Shop premium ethnic wear for women — sarees, kurtis, lehengas, and more.",
    images: [
      {
        url: "/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Rihla Fashion — Premium Fashion Store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rihla Fashion — Premium Fashion Store",
    description:
      "Shop premium fashion for women — sarees, kurtis, lehengas, and more.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${cormorantGaramond.variable} ${manrope.variable} font-body antialiased`}>
        <AuthProvider>{children}</AuthProvider>
        <ToastProvider />
      </body>
    </html>
  );
}
