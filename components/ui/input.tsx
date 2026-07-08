import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-md border border-border bg-background px-4 py-2.5 text-sm font-normal text-foreground shadow-xs transition-all duration-300",
          "placeholder:text-muted-foreground/50 placeholder:font-light",
          "hover:border-foreground/20",
          "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10",
          "disabled:cursor-not-allowed disabled:bg-muted/30 disabled:text-muted-foreground/50 disabled:border-border/50 disabled:shadow-none",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground file:mr-4",
          "read-only:bg-muted/20 read-only:cursor-default read-only:focus:ring-0 read-only:focus:border-border",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
