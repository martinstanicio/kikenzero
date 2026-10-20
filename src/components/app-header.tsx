import { cn } from "cn";

import { AppBreadcrumbs } from "@/components/app-breadcrumbs";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      className={cn(
        "flex h-(--header-height) w-full shrink-0 items-center gap-4 border-b px-4 ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)",
        className,
      )}
      {...props}
    >
      <SidebarTrigger />
      <Separator className="h-4 data-vertical:self-auto" orientation="vertical" />
      <AppBreadcrumbs />
    </header>
  );
}
