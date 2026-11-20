"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "cn";

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-md text-sm font-medium whitespace-nowrap transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border border-input bg-transparent shadow-xs hover:bg-primary/10 hover:text-primary focus-visible:border-primary/40 focus-visible:ring-primary/20 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground hover:aria-pressed:bg-primary/90 hover:aria-pressed:text-primary-foreground data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground dark:focus-visible:ring-primary/40",
        outline: "border border-input bg-transparent shadow-xs hover:bg-muted",
        ghost: "bg-transparent",
        destructive:
          "border border-input bg-transparent shadow-xs hover:bg-destructive/10 hover:text-destructive focus-visible:border-destructive/40 focus-visible:ring-destructive/20 aria-pressed:border-destructive aria-pressed:bg-destructive aria-pressed:text-destructive-foreground hover:aria-pressed:bg-destructive/90 hover:aria-pressed:text-destructive-foreground data-[state=on]:border-destructive data-[state=on]:bg-destructive data-[state=on]:text-destructive-foreground dark:focus-visible:ring-destructive/40",
        catastrophic:
          "border border-input bg-transparent shadow-xs hover:bg-catastrophic/10 hover:text-catastrophic focus-visible:border-catastrophic/40 focus-visible:ring-catastrophic/20 aria-pressed:border-catastrophic aria-pressed:bg-catastrophic aria-pressed:text-catastrophic-foreground hover:aria-pressed:bg-catastrophic/90 hover:aria-pressed:text-catastrophic-foreground data-[state=on]:border-catastrophic data-[state=on]:bg-catastrophic data-[state=on]:text-catastrophic-foreground dark:focus-visible:ring-catastrophic/40",
        critical:
          "border border-input bg-transparent shadow-xs hover:bg-critical/10 hover:text-critical focus-visible:border-critical/40 focus-visible:ring-critical/20 aria-pressed:border-critical aria-pressed:bg-critical aria-pressed:text-critical-foreground hover:aria-pressed:bg-critical/90 hover:aria-pressed:text-critical-foreground data-[state=on]:border-critical data-[state=on]:bg-critical data-[state=on]:text-critical-foreground dark:focus-visible:ring-critical/40",
        moderate:
          "border border-input bg-transparent shadow-xs hover:bg-moderate/10 hover:text-moderate focus-visible:border-moderate/40 focus-visible:ring-moderate/20 aria-pressed:border-moderate aria-pressed:bg-moderate aria-pressed:text-moderate-foreground hover:aria-pressed:bg-moderate/90 hover:aria-pressed:text-moderate-foreground data-[state=on]:border-moderate data-[state=on]:bg-moderate data-[state=on]:text-moderate-foreground dark:focus-visible:ring-moderate/40",
        warning:
          "border border-input bg-transparent shadow-xs hover:bg-warning/10 hover:text-warning focus-visible:border-warning/40 focus-visible:ring-warning/20 aria-pressed:border-warning aria-pressed:bg-warning aria-pressed:text-warning-foreground hover:aria-pressed:bg-warning/90 hover:aria-pressed:text-warning-foreground data-[state=on]:border-warning data-[state=on]:bg-warning data-[state=on]:text-warning-foreground dark:focus-visible:ring-warning/40",
        success:
          "border border-input bg-transparent shadow-xs hover:bg-success/10 hover:text-success focus-visible:border-success/40 focus-visible:ring-success/20 aria-pressed:border-success aria-pressed:bg-success aria-pressed:text-success-foreground hover:aria-pressed:bg-success/90 hover:aria-pressed:text-success-foreground data-[state=on]:border-success data-[state=on]:bg-success data-[state=on]:text-success-foreground dark:focus-visible:ring-success/40",
        info: "border border-input bg-transparent shadow-xs hover:bg-info/10 hover:text-info focus-visible:border-info/40 focus-visible:ring-info/20 aria-pressed:border-info aria-pressed:bg-info aria-pressed:text-info-foreground hover:aria-pressed:bg-info/90 hover:aria-pressed:text-info-foreground data-[state=on]:border-info data-[state=on]:bg-info data-[state=on]:text-info-foreground dark:focus-visible:ring-info/40",
      },
      size: {
        default:
          "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 min-w-10 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      className={cn(toggleVariants({ variant, size, className }))}
      data-slot="toggle"
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
