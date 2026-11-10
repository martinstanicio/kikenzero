import { type Icon, IconChartBarPopular, IconFall } from "@tabler/icons-react";

import type { Permissions } from "@/auth/permissions";

export type NavigationItem = {
  name: string;
  href: string;
  icon: Icon;
  permissions: Permissions;
  matchFullPath?: boolean;
};

export const mainNavigationItems: NavigationItem[] = [
  {
    name: "Dashboard",
    href: "/",
    icon: IconChartBarPopular,
    permissions: {},
    matchFullPath: true,
  },
  {
    name: "Incidentes",
    href: "/incidentes",
    icon: IconFall,
    permissions: { incident: ["read"] },
  },
];

export const secondaryNavigationItems: NavigationItem[] = [];

export const allNavigationItems = [...mainNavigationItems, ...secondaryNavigationItems];
