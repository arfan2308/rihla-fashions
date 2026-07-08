"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, ChevronDown, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CategoryWithChildren } from "@/services/category.service";

interface CategoryTreeProps {
  categories: CategoryWithChildren[];
  activeSlug?: string;
  className?: string;
}

function TreeNode({
  category,
  activeSlug,
  depth = 0,
}: {
  category: CategoryWithChildren;
  activeSlug?: string;
  depth?: number;
}) {
  const [open, setOpen] = useState(depth === 0);
  const hasChildren = category.children.length > 0;
  const isActive = category.slug === activeSlug;

  return (
    <li>
      <div
        className={cn(
          "flex items-center gap-1 rounded-md px-2 py-1.5 text-sm transition-colors",
          isActive ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
        )}
        style={{ paddingLeft: `${(depth + 1) * 12}px` }}
      >
        {hasChildren ? (
          <button
            onClick={() => setOpen(!open)}
            className="shrink-0 text-muted-foreground hover:text-foreground"
            aria-label={open ? "Collapse" : "Expand"}
          >
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        ) : (
          <Tag className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
        )}
        <Link
          href={`/category/${category.slug}`}
          className="flex-1 truncate"
        >
          {category.name}
          {category._count && (
            <span className="ml-1 text-xs text-muted-foreground">({category._count.products})</span>
          )}
        </Link>
      </div>
      {hasChildren && open && (
        <ul>
          {category.children.map((child) => (
            <TreeNode key={child.id} category={child} activeSlug={activeSlug} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function CategoryTree({ categories, activeSlug, className }: CategoryTreeProps) {
  return (
    <nav aria-label="Categories" className={cn("space-y-0.5", className)}>
      <ul>
        {categories.map((cat) => (
          <TreeNode key={cat.id} category={cat} activeSlug={activeSlug} />
        ))}
      </ul>
    </nav>
  );
}
