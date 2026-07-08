import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { buildBreadcrumbList } from "@/lib/structured-data";

interface BreadcrumbSegment {
  name: string;
  href?: string;
}

interface CategoryBreadcrumbProps {
  segments: BreadcrumbSegment[];
  className?: string;
}

export default function CategoryBreadcrumb({ segments, className }: CategoryBreadcrumbProps) {
  const allSegments: BreadcrumbSegment[] = [{ name: "Home", href: "/" }, ...segments];

  const jsonLd = buildBreadcrumbList(
    allSegments.map((s) => ({ name: s.name, url: s.href ?? "#" }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className={className ?? "flex items-center gap-1 text-sm"}>
        <ol className="flex items-center flex-wrap gap-1">
          {allSegments.map((seg, idx) => {
            const isLast = idx === allSegments.length - 1;
            return (
              <li key={idx} className="flex items-center gap-1">
                {idx === 0 && <Home className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />}
                {seg.href && !isLast ? (
                  <Link
                    href={seg.href}
                    className={idx === 0 ? "sr-only" : "text-muted-foreground hover:text-foreground transition-colors"}
                  >
                    {seg.name}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className={isLast ? "font-medium text-foreground" : idx === 0 ? "sr-only" : "text-muted-foreground"}
                  >
                    {seg.name}
                  </span>
                )}
                {!isLast && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" aria-hidden />}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
