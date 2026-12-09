import {
  type Icon,
  IconChartBarPopular,
  IconChecklist,
  IconClipboardCheck,
  IconEyeSearch,
  IconFall,
  IconSettings,
  IconUser,
  IconUserShare,
  IconUsersGroup,
} from "@tabler/icons-react";

import { configNavigationItems } from "@/app/(default)/config/navigation";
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
    name: "Mi perfil",
    href: "/",
    icon: IconUser,
    permissions: {},
    matchFullPath: true,
  },
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: IconChartBarPopular,
    permissions: { incident: ["read"], severity: ["read"] },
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
    icon: IconEyeSearch,
    permissions: { "quick-observation": ["read"] },
  },
  {
    name: "BOS",
    href: "/bos",
    icon: IconClipboardCheck,
    permissions: [{ "bos-evaluation": ["read"] }, { "bos-template": ["read"] }],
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
