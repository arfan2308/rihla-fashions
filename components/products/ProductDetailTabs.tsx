"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface Tab {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface ProductDetailTabsProps {
  description?: string | null;
  tags?: string[];
}

export default function ProductDetailTabs({ description, tags }: ProductDetailTabsProps) {
  const tabs: Tab[] = [
    {
      id: "description",
      label: "Description",
      content: description ? (
        <div className="prose prose-sm max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: description }} />
      ) : (
        <p className="text-muted-foreground text-sm">No description provided.</p>
      ),
    },
    {
      id: "details",
      label: "Details",
      content: (
        <div className="space-y-2 text-sm">
          {tags && tags.length > 0 ? (
            <div>
              <p className="font-medium text-foreground mb-2">Tags</p>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span key={t} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No additional details available.</p>
          )}
        </div>
      ),
    },
    {
      id: "reviews",
      label: "Reviews",
      content: (
        <p className="text-muted-foreground text-sm">Reviews will be available in a future update.</p>
      ),
    },
  ];

  const [active, setActive] = useState("description");

  return (
    <div className="space-y-4">
      <div className="flex border-b border-border gap-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px",
              active === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="py-2">
        {tabs.find((t) => t.id === active)?.content}
      </div>
    </div>
  );
}
