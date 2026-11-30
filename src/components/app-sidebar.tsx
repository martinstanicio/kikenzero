"use client";

import { IconShield } from "@tabler/icons-react";
import Link from "next/link";
import { Suspense } from "react";

import { mainNavigationItems, secondaryNavigationItems } from "@/app/navigation";
import { AppSidebarMenuItem } from "@/components/app-sidebar-menu-item";
import { AppSidebarUser } from "@/components/app-sidebar-user";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  visibleMainHrefs: string[];
  visibleSecondaryHrefs: string[];
};

export function AppSidebar({
  collapsible = "icon",
  visibleMainHrefs,
  visibleSecondaryHrefs,
  ...props
}: AppSidebarProps) {
  const { state } = useSidebar();

  const visibleMainNavigationItems = mainNavigationItems.filter((item) =>
    visibleMainHrefs.includes(item.href),
  );
  const visibleSecondaryNavigationItems = secondaryNavigationItems.filter((item) =>
    visibleSecondaryHrefs.includes(item.href),
  );

  return (
    <Sidebar collapsible={collapsible} {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/" />} size="lg" tooltip="Kikenzero">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <IconShield />
              </div>
              <span className="truncate text-left text-lg leading-tight font-semibold">
                Kikenzero
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {visibleMainNavigationItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupContent className="flex flex-col gap-2">
              <SidebarMenu>
                {visibleMainNavigationItems.map((item) => (
                  <Suspense key={item.name}>
                    <AppSidebarMenuItem item={item} />
                  </Suspense>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {visibleSecondaryNavigationItems.length > 0 && (
          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleSecondaryNavigationItems.map((item) => (
                  <Suspense key={item.name}>
                    <AppSidebarMenuItem item={item} />
                  </Suspense>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        <ThemeToggle state={state} />
        <AppSidebarUser />
      </SidebarFooter>
    </Sidebar>
  );
}
