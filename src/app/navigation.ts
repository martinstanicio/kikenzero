import {
  type Icon,
  IconAlertTriangle,
  IconChartBarPopular,
  IconFall,
  IconSettings,
  IconUsersGroup,
} from "@tabler/icons-react";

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
  {
    name: "Observaciones rápidas",
    href: "/observaciones-rapidas",
    icon: IconAlertTriangle,
    permissions: { "quick-observation": ["read"] },
  },
];

export const secondaryNavigationItems: NavigationItem[] = [
  {
    name: "Empleados",
    href: "/empleados",
    icon: IconUsersGroup,
    permissions: { employee: ["read"] },
  },
  {
    name: "Configuración",
    href: "/config",
    icon: IconSettings,
    permissions: {},
  },
];

export const allNavigationItems = [...mainNavigationItems, ...secondaryNavigationItems];
