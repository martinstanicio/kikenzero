"use client";

import { IconShield } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import {
  type NavigationItem,
  mainNavigationItems,
  secondaryNavigationItems,
} from "@/app/navigation";
import { authClient, useSession } from "@/auth/client";
import { AppUser } from "@/components/app-user";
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
import { Skeleton } from "@/components/ui/skeleton";

export function AppSidebar({
  collapsible = "icon",
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { state } = useSidebar();
  const { data: session, isPending } = useSession();
  const [visibleMainNavigationItems, setVisibleMainNavigationItems] = useState<NavigationItem[]>(
    [],
  );
  const [visibleSecondaryNavigationItems, setVisibleSecondaryNavigationItems] = useState<
    NavigationItem[]
  >([]);
  const [isCheckingPermissions, setIsCheckingPermissions] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function checkPermissions() {
      if (isPending) return;

      if (!session?.user) {
        if (isMounted) {
          setVisibleMainNavigationItems([]);
          setVisibleSecondaryNavigationItems([]);
          setIsCheckingPermissions(false);
        }

        return;
      }

      const filterItems = async (items: NavigationItem[]) => {
        const itemChecks = await Promise.all(
          items.map(async (item) => {
            if (Object.keys(item.permissions).length === 0) return item;

            try {
              const res = await authClient.admin.hasPermission({
                permissions: item.permissions,
                userId: session.user.id,
              });

              if (res.data?.success) return item;
            } catch {}

            return null;
          }),
        );

        return itemChecks.filter((item): item is NavigationItem => item !== null);
      };

      const [filteredMain, filteredSecondary] = await Promise.all([
        filterItems(mainNavigationItems),
        filterItems(secondaryNavigationItems),
      ]);

      if (!isMounted) return;

      setVisibleMainNavigationItems(filteredMain);
      setVisibleSecondaryNavigationItems(filteredSecondary);
      setIsCheckingPermissions(false);
    }

    void checkPermissions();

    return () => {
      isMounted = false;
    };
  }, [session?.user?.id, isPending]);

  const renderMenuItem = (item: NavigationItem) => (
    <SidebarMenuItem key={item.name}>
      <SidebarMenuButton
        isActive={item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)}
        render={<Link href={item.href} />}
        tooltip={item.name}
      >
        <item.icon />
        <span>{item.name}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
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
        {isCheckingPermissions ? (
          <>
            <SidebarGroup>
              <SidebarGroupContent className="flex flex-col gap-2">
                <SidebarMenu>
                  {Array.from({ length: 5 }, (_, index) => (
                    <SidebarMenuItem key={index}>
                      <SidebarMenuButton className="pointer-events-none">
                        <Skeleton className="size-4 shrink-0" />
                        <Skeleton className="h-4 w-32" />
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-auto">
              <SidebarGroupContent>
                <SidebarMenu>
                  {Array.from({ length: 2 }, (_, index) => (
                    <SidebarMenuItem key={index}>
                      <SidebarMenuButton className="pointer-events-none">
                        <Skeleton className="size-4 shrink-0" />
                        <Skeleton className="h-4 w-24" />
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        ) : (
          <>
            {visibleMainNavigationItems.length > 0 && (
              <SidebarGroup>
                <SidebarGroupContent className="flex flex-col gap-2">
                  <SidebarMenu>{visibleMainNavigationItems.map(renderMenuItem)}</SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}

            {visibleSecondaryNavigationItems.length > 0 && (
              <SidebarGroup className="mt-auto">
                <SidebarGroupContent>
                  <SidebarMenu>{visibleSecondaryNavigationItems.map(renderMenuItem)}</SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </>
        )}
      </SidebarContent>

      <SidebarFooter>
        <ThemeToggle state={state} />
        <AppUser />
      </SidebarFooter>
    </Sidebar>
  );
}
