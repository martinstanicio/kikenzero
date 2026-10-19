import {
  type Icon,
  IconAlertTriangle,
  IconBandage,
  IconChartBarPopular,
  IconClipboardList,
  IconHierarchy,
  IconListCheck,
  IconShieldCheck,
} from "@tabler/icons-react";

export interface NavigationItem {
  name: string;
  href: string;
  icon: Icon;
}

export const mainNavigationItems: NavigationItem[] = [
  {
    name: "Dashboard",
    href: "/",
    icon: IconChartBarPopular,
  },
  {
    name: "Procesos",
    href: "/procesos",
    icon: IconHierarchy,
  },
  {
    name: "Medidas",
    href: "/medidas",
    icon: IconListCheck,
  },
];

export const secondaryNavigationItems: NavigationItem[] = [
  {
    name: "Elementos de protección personal",
    href: "/elementos-proteccion-personal",
    icon: IconShieldCheck,
  },
  {
    name: "Daños potenciales",
    href: "/danos-potenciales",
    icon: IconAlertTriangle,
  },
  {
    name: "Consecuencias / Lesiones",
    href: "/consecuencias-lesiones",
    icon: IconBandage,
  },
  {
    name: "Programas Corporativos de Seguridad",
    href: "/programas-seguridad",
    icon: IconClipboardList,
  },
];
