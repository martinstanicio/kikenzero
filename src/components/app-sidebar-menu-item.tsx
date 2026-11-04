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

  return (
    <SidebarMenuItem {...props}>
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
}
