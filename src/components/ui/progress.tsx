"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "cn";

const progressTrackVariants = cva(
  "relative flex h-1.5 w-full items-center overflow-x-hidden rounded-full",
  {
    variants: {
      variant: {
        default: "bg-primary/20",
        destructive: "bg-destructive/20",
        catastrophic: "bg-catastrophic/20",
        critical: "bg-critical/20",
        moderate: "bg-moderate/20",
        warning: "bg-warning/20",
        success: "bg-success/20",
        info: "bg-info/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const progressIndicatorVariants = cva("h-full transition-all", {
  variants: {
    variant: {
      default: "bg-primary",
      destructive: "bg-destructive",
      catastrophic: "bg-catastrophic",
      critical: "bg-critical",
      moderate: "bg-moderate",
      warning: "bg-warning",
      success: "bg-success",
      info: "bg-info",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

function Progress({
  className,
  children,
  value,
  variant = "default",
  ...props
}: ProgressPrimitive.Root.Props & VariantProps<typeof progressIndicatorVariants>) {
  return (
    <ProgressPrimitive.Root
      className={cn("flex flex-wrap gap-3", className)}
      data-slot="progress"
      value={value}
      {...props}
    >
      {children}
      <ProgressTrack variant={variant}>
        <ProgressIndicator variant={variant} />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  );
}

function ProgressTrack({
  className,
  variant = "default",
  ...props
}: ProgressPrimitive.Track.Props & VariantProps<typeof progressTrackVariants>) {
  return (
    <ProgressPrimitive.Track
      className={cn(progressTrackVariants({ variant }), className)}
      data-slot="progress-track"
      {...props}
    />
  );
}

function ProgressIndicator({
  className,
  variant = "default",
  ...props
}: ProgressPrimitive.Indicator.Props & VariantProps<typeof progressIndicatorVariants>) {
  return (
    <ProgressPrimitive.Indicator
      className={cn(progressIndicatorVariants({ variant }), className)}
      data-slot="progress-indicator"
      {...props}
    />
  );
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  );
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn("ml-auto text-sm text-muted-foreground tabular-nums", className)}
      data-slot="progress-value"
      {...props}
    />
  );
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue };
