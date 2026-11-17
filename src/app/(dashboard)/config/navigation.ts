import { Icon, IconAlertCircle } from "@tabler/icons-react";

import { Permissions } from "@/auth/permissions";

export type NavigationItem = {
  name: string;
  description: string;
  href: string;
  icon: Icon;
  permissions: Permissions;
};

export const configNavigationItems: NavigationItem[] = [
  {
    name: "Severidad",
    description: "Niveles de severidad y criticidad asignados a incidentes.",
    href: "/config/severidad",
    icon: IconAlertCircle,
    permissions: { severity: ["read"] },
  },
];
