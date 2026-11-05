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
  // {
  //   name: "Procesos",
  //   href: "/procesos",
  //   icon: IconHierarchy,
  // },
  // {
  //   name: "Medidas",
  //   href: "/medidas",
  //   icon: IconListCheck,
  // },
];

export const secondaryNavigationItems: NavigationItem[] = [
  // {
  //   name: "Elementos de protección personal",
  //   href: "/elementos-proteccion-personal",
  //   icon: IconShieldCheck,
  // },
  // {
  //   name: "Daños potenciales",
  //   href: "/danos-potenciales",
  //   icon: IconAlertTriangle,
  // },
  // {
  //   name: "Consecuencias / Lesiones",
  //   href: "/consecuencias-lesiones",
  //   icon: IconBandage,
  // },
  // {
  //   name: "Programas Corporativos de Seguridad",
  //   href: "/programas-seguridad",
  //   icon: IconClipboardList,
  // },
];
