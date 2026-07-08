import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-md border border-border bg-background px-4 py-3 text-sm font-normal text-foreground shadow-xs transition-all duration-300 resize-y",
        "placeholder:text-muted-foreground/50 placeholder:font-light",
        "hover:border-foreground/20",
        "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10",
        "disabled:cursor-not-allowed disabled:bg-muted/30 disabled:text-muted-foreground/50 disabled:border-border/50 disabled:shadow-none disabled:resize-none",
        "read-only:bg-muted/20 read-only:cursor-default read-only:focus:ring-0 read-only:focus:border-border",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
