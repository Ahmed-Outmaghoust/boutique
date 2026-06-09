import * as React from "react";

import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded-md border border-border bg-muted px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/15",
        className,
      )}
      {...props}
    />
  );
}
