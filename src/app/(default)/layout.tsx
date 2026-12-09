import {
  type NavigationItem,
  mainNavigationItems,
  secondaryNavigationItems,
} from "@/app/navigation";
import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { BreadcrumbProvider } from "@/components/breadcrumb-provider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { hasAnyPermissions, hasPermissions } from "@/lib/permissions";

async function canAccessItem(item: NavigationItem): Promise<boolean> {
  if (Array.isArray(item.permissions)) return hasAnyPermissions(item.permissions);

  if (Object.keys(item.permissions).length === 0) return true;

  return hasPermissions(item.permissions);
}

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const [mainChecks, secondaryChecks] = await Promise.all([
    Promise.all(mainNavigationItems.map(canAccessItem)),
    Promise.all(secondaryNavigationItems.map(canAccessItem)),
  ]);

  const visibleMainHrefs = mainNavigationItems
    .filter((_, index) => mainChecks[index])
    .map((item) => item.href);

  const visibleSecondaryHrefs = secondaryNavigationItems
    .filter((_, index) => secondaryChecks[index])
    .map((item) => item.href);

  return (
    <BreadcrumbProvider>
      <SidebarProvider
        className="h-svh overflow-hidden"
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar
          variant="sidebar"
          visibleMainHrefs={visibleMainHrefs}
          visibleSecondaryHrefs={visibleSecondaryHrefs}
        />
        <SidebarInset>
          <AppHeader />
          <ScrollArea className="min-h-0">
            <main className="mx-auto flex max-w-7xl flex-1 flex-col gap-6 p-6">{children}</main>
          </ScrollArea>
        </SidebarInset>
      </SidebarProvider>
    </BreadcrumbProvider>
  );
}
