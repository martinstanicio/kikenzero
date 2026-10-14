"use client";

import { cn } from "cn";
import { Brand } from "@/components/brand";
import { Profile } from "@/components/profile";

export function Header({
  className,
  ...props
}: React.ComponentProps<"header">) {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex w-full items-center justify-between border-border border-b bg-background p-4",
        className,
      )}
      {...props}
    >
      <Brand />

      <Profile name={"John Doe"} />
    </header>
  );
}
