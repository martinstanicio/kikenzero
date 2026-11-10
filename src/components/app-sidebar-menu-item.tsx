"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { type NavigationItem } from "@/app/navigation";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

type AppSidebarMenuItemProps = React.ComponentProps<typeof SidebarMenuItem> & {
  item: NavigationItem;
};

export function AppSidebarMenuItem({ item, ...props }: AppSidebarMenuItemProps) {
  const pathname = usePathname();

  const isActive = item.matchFullPath
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <SidebarMenuItem {...props}>
      <SidebarMenuButton isActive={isActive} render={<Link href={item.href} />} tooltip={item.name}>
        <item.icon />
        <span>{item.name}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
