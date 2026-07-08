import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-6 py-24 text-center",
        className
      )}
    >
      {Icon && (
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-soft">
          <Icon className="h-7 w-7 text-muted-foreground/50" />
        </div>
      )}
      <div className="space-y-2 max-w-md">
        <h3 className="text-xl font-display font-normal text-foreground">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground font-light leading-relaxed">{description}</p>
        )}
      </div>
      {action && (
        <Button
          variant="outline"
          onClick={action.onClick}
          asChild={!!action.href}
          className="mt-2"
        >
          {action.href ? (
            <a href={action.href}>{action.label}</a>
          ) : (
            action.label
          )}
        </Button>
      )}
    </div>
  );
}
