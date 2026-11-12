import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const cardVariants = cva(
  "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl py-(--card-spacing) text-sm shadow-xs [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground ring-1 ring-foreground/10",
        primary:
          "bg-primary/5 text-card-foreground ring-1 ring-primary/30 dark:bg-primary/10 dark:ring-primary/40 [&_[data-slot=card-footer]]:border-primary/20",
        destructive:
          "bg-destructive/5 text-card-foreground ring-1 ring-destructive/30 dark:bg-destructive/10 dark:ring-destructive/40 [&_[data-slot=card-footer]]:border-destructive/20",
        catastrophic:
          "bg-catastrophic/5 text-card-foreground ring-1 ring-catastrophic/30 dark:bg-catastrophic/10 dark:ring-catastrophic/40 [&_[data-slot=card-footer]]:border-catastrophic/20",
        critical:
          "bg-critical/5 text-card-foreground ring-1 ring-critical/30 dark:bg-critical/10 dark:ring-critical/40 [&_[data-slot=card-footer]]:border-critical/20",
        moderate:
          "bg-moderate/5 text-card-foreground ring-1 ring-moderate/30 dark:bg-moderate/10 dark:ring-moderate/40 [&_[data-slot=card-footer]]:border-moderate/20",
        warning:
          "bg-warning/5 text-card-foreground ring-1 ring-warning/30 dark:bg-warning/10 dark:ring-warning/40 [&_[data-slot=card-footer]]:border-warning/20",
        success:
          "bg-success/5 text-card-foreground ring-1 ring-success/30 dark:bg-success/10 dark:ring-success/40 [&_[data-slot=card-footer]]:border-success/20",
        insignificant:
          "bg-insignificant/5 text-card-foreground ring-1 ring-insignificant/30 dark:bg-insignificant/10 dark:ring-insignificant/40 [&_[data-slot=card-footer]]:border-insignificant/20",
        info: "bg-info/5 text-card-foreground ring-1 ring-info/30 dark:bg-info/10 dark:ring-info/40 [&_[data-slot=card-footer]]:border-info/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Card({
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    size?: "default" | "sm";
  }) {
  return (
    <div
      className={cn(cardVariants({ variant }), className)}
      data-size={size}
      data-slot="card"
      data-variant={variant}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className,
      )}
      data-slot="card-header"
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "font-heading text-base leading-normal font-medium group-data-[size=sm]/card:text-sm",
        className,
      )}
      data-slot="card-title"
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("text-sm text-muted-foreground", className)}
      data-slot="card-description"
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      data-slot="card-action"
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-3 px-(--card-spacing)", className)}
      data-slot="card-content"
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex items-center rounded-b-xl px-(--card-spacing) [.border-t]:pt-(--card-spacing)",
        className,
      )}
      data-slot="card-footer"
      {...props}
    />
  );
}

export {
  Card,
  cardVariants,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
