import { type Icon, IconChartBarPopular, IconFall } from "@tabler/icons-react";

import type { Permissions } from "@/auth/permissions";

export type NavigationItem = {
  name: string;
  href: string;
  icon: Icon;
  permissions: Permissions;
};

export const mainNavigationItems: NavigationItem[] = [
  {
    name: "Dashboard",
    href: "/",
    icon: IconChartBarPopular,
    permissions: {},
  },
  {
    name: "Incidentes",
    href: "/incidentes",
    icon: IconFall,
    permissions: { incident: ["read"] },
  },
];

export const secondaryNavigationItems: NavigationItem[] = [];
