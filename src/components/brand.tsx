"use client";

import { cn } from "cn";
import Link from "next/link";
import { CompanyLogo } from "@/components/company-logo";
import { SystemLogo } from "@/components/system-logo";

export function Brand({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex items-center", className)} {...props}>
      <Link
        className="group flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        href="/"
      >
        <div className="flex items-center gap-2">
          <CompanyLogo />
          <SystemLogo />
        </div>

        <span className="font-bold text-base text-foreground tracking-tight group-hover:text-foreground/90">
          Kiken<span className="font-bold text-primary">zero</span>
        </span>
      </Link>
    </div>
  );
}
