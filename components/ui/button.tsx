import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        default:
          "bg-primary px-5 text-primary-foreground shadow-sm hover:bg-accent",
        secondary:
          "bg-accent px-5 text-white shadow-sm hover:bg-primary",
        outline:
          "border border-border bg-card px-5 text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground",
        ghost:
          "bg-transparent px-3 text-slate-700 hover:bg-muted hover:text-primary",
        danger:
          "bg-danger px-5 text-white hover:bg-danger/90",
      },
      size: {
        default: "h-10",
        sm: "h-8 px-3 text-[11px]",
        lg: "h-12 px-7",
        icon: "h-10 w-10 px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
