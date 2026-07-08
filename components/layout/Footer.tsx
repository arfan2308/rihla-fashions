import Link from "next/link";
import { getFlatCategories } from "@/services/category.service";
import Image from "next/image";


const CATEGORY_LIMIT = 8;

const HELP_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "FAQs", href: "/contact" },
  { label: "Shipping Policy", href: "/contact" },
  { label: "Returns & Refunds", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

export default async function Footer() {
  const allCategories = await getFlatCategories();
  const visibleCategories = allCategories.slice(0, CATEGORY_LIMIT);
  const hasMore = allCategories.length > CATEGORY_LIMIT;

  return (
    <footer className="relative border-t border-border bg-soft text-foreground mt-24 pb-24 sm:pb-8 antialiased">
      {/* Editorial Top Border Accent */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-muted-foreground/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8 pt-20 pb-12">
        {/* Main Composition */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 lg:gap-16 pb-16 border-b border-border/40">

          {/* Brand Presentation Column (Spans 4 cols on large screens) */}
          <div className="md:col-span-5 lg:col-span-4 space-y-6">
            <Link href="/" className="inline-block transition-opacity hover:opacity-80">
              <Image
                src="/rihla-logo.png"
                alt="Rihla Fashion"
                width={160}
                height={52}
                priority
                className="h-auto w-auto"
              />
            </Link>
            <p className="text-sm text-muted-foreground/80 font-light leading-relaxed max-w-sm">
              Premium ethnic wear for the modern woman. Celebrating centuries-old heritage through a lens of clean, contemporary elegance.
            </p>
            {/* Social Links - Minimal Circular Silhouette */}
            <div className="flex gap-2.5 pt-2">
              {/* Instagram */}
              <a
                href="https://www.instagram.com/rihlafashions?utm_source=qr&igsh=N2I5c2Q0cDhjM3No"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="group flex h-9 w-9 items-center justify-center rounded-full border border-border bg-transparent text-muted-foreground transition-all duration-300 hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <svg
                  className="h-4 w-4 transition-transform duration-300 group-hover:scale-90"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/share/19NQuS5MoL/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="group flex h-9 w-9 items-center justify-center rounded-full border border-border bg-transparent text-muted-foreground transition-all duration-300 hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <svg
                  className="h-4 w-4 transition-transform duration-300 group-hover:scale-90"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/company/rihla-fashions/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="group flex h-9 w-9 items-center justify-center rounded-full border border-border bg-transparent text-muted-foreground transition-all duration-300 hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <svg
                  className="h-4 w-4 transition-transform duration-300 group-hover:scale-90"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.447 20.452H16.89V14.87c0-1.331-.027-3.045-1.856-3.045-1.858 0-2.142 1.451-2.142 2.949v5.678H9.336V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.369-1.85 3.603 0 4.268 2.37 4.268 5.455v6.286zM5.337 7.433a2.063 2.063 0 110-4.126 2.063 2.063 0 010 4.126zM7.119 20.452H3.556V9h3.563v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>

              {/* Threads */}
              <a
                href="https://www.threads.com/@rihlafashions"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Threads"
                className="group flex h-9 w-9 items-center justify-center rounded-full border border-border bg-transparent text-muted-foreground transition-all duration-300 hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <svg
                  className="h-4 w-4 transition-transform duration-300 group-hover:scale-90"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm2.658 16.675c-.711.77-1.81 1.162-3.27 1.162-2.273 0-3.916-1.114-4.3-3.03l1.846-.496c.278 1.168 1.197 1.778 2.497 1.778 1.077 0 1.798-.474 1.798-1.244 0-.617-.46-.973-1.557-1.122l-1.168-.162c-2.015-.276-3.098-1.29-3.098-2.885 0-1.896 1.57-3.173 3.866-3.173 2.17 0 3.58 1.12 3.85 3.032.833.24 1.545.64 2.048 1.167.858.898 1.205 2.043.974 3.228-.161.826-.572 1.588-1.486 2.245zm-.628-5.655c-.254-1.12-.98-1.72-2.093-1.72-.92 0-1.547.447-1.547 1.093 0 .53.4.858 1.34.992l1.227.172c.4.056.756.12 1.073.2-.001-.259-.001-.503 0-.737z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com/@rihlafashions?si=jM2iC6hr3RQtzRuA"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="group flex h-9 w-9 items-center justify-center rounded-full border border-border bg-transparent text-muted-foreground transition-all duration-300 hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <svg
                  className="h-4 w-4 transition-transform duration-300 group-hover:scale-90"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M23.498 6.186a2.966 2.966 0 00-2.087-2.097C19.555 3.6 12 3.6 12 3.6s-7.555 0-9.411.489A2.966 2.966 0 00.502 6.186C0 8.054 0 12 0 12s0 3.946.502 5.814a2.966 2.966 0 002.087 2.097C4.445 20.4 12 20.4 12 20.4s7.555 0 9.411-.489a2.966 2.966 0 002.087-2.097C24 15.946 24 12 24 12s0-3.946-.502-5.814zM9.6 15.568V8.432L15.818 12 9.6 15.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Navigation Links Blocks */}
          <div className="grid grid-cols-2 gap-8 md:col-span-7 lg:col-span-4 md:pl-4">
            {/* Shop Column — hidden when no active categories */}
            {visibleCategories.length > 0 && (
              <div className="space-y-5">
                <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground/90">
                  Shop
                </h3>
                <ul className="space-y-3">
                  {visibleCategories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/category/${cat.slug}`}
                        className="text-[13px] font-light text-muted-foreground hover:text-foreground transition-colors duration-200 block relative w-fit after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-foreground after:transition-all after:duration-300"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                  {hasMore && (
                    <li>
                      <Link
                        href="/categories"
                        className="text-[13px] font-light text-muted-foreground/60 hover:text-foreground transition-colors duration-200 block relative w-fit after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-foreground after:transition-all after:duration-300"
                      >
                        View All Categories →
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            )}

            {/* Help Column */}
            <div className="space-y-5">
              <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground/90">
                Assistance
              </h3>
              <ul className="space-y-3">
                {HELP_LINKS.map((l, idx) => (
                  <li key={`${l.href}-${idx}`}>
                    <Link
                      href={l.href}
                      className="text-[13px] font-light text-muted-foreground hover:text-foreground transition-colors duration-200 block relative w-fit after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-foreground after:transition-all after:duration-300"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter Column (Spans 4 cols, modern elegant box arrangement) */}
          <div className="md:col-span-12 lg:col-span-4 lg:pl-6 space-y-5">
            <div className="bg-background border border-border p-6 md:p-8 rounded-md backdrop-blur-sm">
              <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground/90">
                The Journal
              </h3>
              <p className="text-[13px] text-muted-foreground/80 font-light mt-2 mb-6 leading-relaxed">
                Subscribe to receive private collection previews, seasonal lookbooks, and studio updates.
              </p>
              <div className="flex flex-col gap-2.5">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="flex h-10 w-full rounded-md border-b border-t-0 border-l-0 border-r-0 border-border bg-transparent px-0 py-2 text-sm font-light tracking-wide placeholder:text-muted-foreground/50 placeholder:font-light focus:border-primary focus:outline-none focus:ring-0 transition-colors duration-300"
                />
                <button
                  type="button"
                  className="h-10 mt-2 w-full rounded-md bg-foreground text-background text-xs font-medium uppercase tracking-[0.2em] hover:bg-foreground/90 transition-colors duration-300 active:scale-[0.99]"
                >
                  Subscribe
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Footer Bottom Meta Section */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] uppercase tracking-[0.15em] text-muted-foreground/70 font-light">
          <p className="order-2 md:order-1 text-center md:text-left">
            © {new Date().getFullYear()} Rihla Fashion. All rights reserved.
          </p>
          <div className="flex items-center gap-6 order-1 md:order-2">
            <Link href="/terms" className="hover:text-foreground transition-colors duration-200">
              Terms of Use
            </Link>
            <span className="text-border/40 font-display">/</span>
            <Link href="/privacy-policy" className="hover:text-foreground transition-colors duration-200">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}