import * as React from "react";

import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border border-border bg-muted px-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/15",
        className,
      )}
      {...props}
    />
  );
}
