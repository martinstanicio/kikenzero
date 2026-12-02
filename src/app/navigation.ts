import {
  type Icon,
  IconAlertTriangle,
  IconChartBarPopular,
  IconChecklist,
  IconFall,
  IconSettings,
  IconUserShare,
  IconUsersGroup,
} from "@tabler/icons-react";

import { configNavigationItems } from "@/app/(dashboard)/config/navigation";
import type { Permissions } from "@/auth/permissions";

export type NavigationItem = {
  name: string;
  href: string;
  icon: Icon;
  permissions: Permissions | Permissions[];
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
  {
    name: "Acciones",
    href: "/acciones",
    icon: IconChecklist,
    permissions: { action: ["read"] },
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
    name: "Personas externas",
    href: "/personas-externas",
    icon: IconUserShare,
    permissions: { "external-person": ["read"] },
  },
  {
    name: "Configuración",
    href: "/config",
    icon: IconSettings,
    permissions: configNavigationItems.flatMap((item) => item.permissions),
  },
];

export const allNavigationItems = [...mainNavigationItems, ...secondaryNavigationItems];
