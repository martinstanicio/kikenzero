"use client";

import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconLoader,
} from "@tabler/icons-react";
import { cva } from "class-variance-authority";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const sonnerVariants = cva("", {
  variants: {
    variant: {
      default: "border-border! bg-popover! text-popover-foreground!",
      success: "border-success! bg-success! text-success-foreground!",
      info: "border-info! bg-info! text-info-foreground!",
      warning: "border-warning! bg-warning! text-warning-foreground!",
      error: "border-destructive! bg-destructive! text-destructive-foreground!",
      loading: "border-border! bg-popover! text-popover-foreground!",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const Toaster = ({ toastOptions, ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      className="group"
      icons={{
        success: <IconCircleCheck className="size-4" />,
        info: <IconInfoCircle className="size-4" />,
        warning: <IconAlertTriangle className="size-4" />,
        error: <IconAlertOctagon className="size-4" />,
        loading: <IconLoader className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      theme={theme as ToasterProps["theme"]}
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast: "cn-toast",
          default: sonnerVariants({ variant: "default" }),
          success: sonnerVariants({ variant: "success" }),
          info: sonnerVariants({ variant: "info" }),
          warning: sonnerVariants({ variant: "warning" }),
          error: sonnerVariants({ variant: "error" }),
          loading: sonnerVariants({ variant: "loading" }),
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
};

export { Toaster, sonnerVariants };
