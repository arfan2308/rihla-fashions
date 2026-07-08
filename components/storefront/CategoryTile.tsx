import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface CategoryTileProps {
  name: string;
  slug: string;
  image?: string | null;
  productCount?: number;
  className?: string;
}

export default function CategoryTile({
  name,
  slug,
  image,
  productCount,
  className,
}: CategoryTileProps) {
  return (
    <Link
      href={`/category/${slug}`}
      className={cn(
        "group relative overflow-hidden rounded-md bg-muted flex flex-col items-center justify-center gap-2 p-4 aspect-square text-center transition-all duration-300 hover:shadow-md border border-border/40",
        className
      )}
    >
      {image ? (
        <>
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
          <span className="relative z-10 text-sm sm:text-base font-medium text-background drop-shadow">
            {name}
          </span>
          {productCount !== undefined && productCount > 0 && (
            <span className="relative z-10 text-xs text-background/80">{productCount} items</span>
          )}
        </>
      ) : (
        <>
          <span className="text-2xl font-display text-primary/20 select-none uppercase">
            {name.charAt(0)}
          </span>
          <span className="text-sm font-medium text-foreground">{name}</span>
          {productCount !== undefined && productCount > 0 && (
            <span className="text-xs text-muted-foreground">{productCount} items</span>
          )}
        </>
      )}
    </Link>
  );
}
