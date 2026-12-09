import {
  Icon,
  IconAlertCircle,
  IconAlertTriangle,
  IconAward,
  IconBriefcase,
  IconBuilding,
  IconCategory,
  IconCertificate,
  IconClipboardList,
  IconClock,
  IconCompass,
  IconFirstAidKit,
  IconHeartbeat,
  IconListCheck,
  IconShield,
  IconTool,
} from "@tabler/icons-react";

import { Permissions } from "@/auth/permissions";

export type NavigationItem = {
  name: string;
  description: string;
  href: string;
  icon: Icon;
  permissions: Permissions[];
};

const CATALOG_MANAGE_ACTIONS = [
  "create",
  "update",
  "deactivate",
  "reactivate",
  "delete",
  "history",
] as const;

type CatalogModule =
  | "severity"
  | "department"
  | "classification"
  | "degree-of-injury"
  | "employment-type"
  | "job-type"
  | "operation-procedure"
  | "potential-harm"
  | "shop-axis"
  | "work-classification"
  | "work-frequency"
  | "yokoten-rank"
  | "injury-consequence"
  | "personal-protective-equipment"
  | "corporate-safety-program";

function catalogManagePermissions(module: CatalogModule): Permissions[] {
  return CATALOG_MANAGE_ACTIONS.map((action) => ({ [module]: [action] }));
}

export const configNavigationItems: NavigationItem[] = [
  {
    name: "Severidad",
    description: "Niveles de severidad y criticidad asignados a incidentes.",
    href: "/config/severidad",
    icon: IconAlertCircle,
    permissions: catalogManagePermissions("severity"),
  },
  {
    name: "Departamentos",
    description: "Departamentos de la planta asociados a incidentes y observaciones.",
    href: "/config/departamentos",
    icon: IconBuilding,
    permissions: catalogManagePermissions("department"),
  },
  {
    name: "Clasificaciones",
    description: "Clasificaciones disponibles para categorizar incidentes.",
    href: "/config/clasificaciones",
    icon: IconCategory,
    permissions: catalogManagePermissions("classification"),
  },
  {
    name: "Grados de lesión",
    description: "Niveles de grado de lesión registrados en incidentes.",
    href: "/config/grados-de-lesion",
    icon: IconFirstAidKit,
    permissions: catalogManagePermissions("degree-of-injury"),
  },
  {
    name: "Tipos de empleo",
    description: "Modalidades de empleo de las personas involucradas en incidentes.",
    href: "/config/tipos-de-empleo",
    icon: IconBriefcase,
    permissions: catalogManagePermissions("employment-type"),
  },
  {
    name: "Tipos de trabajo",
    description: "Tipos de trabajo realizados al momento de un incidente.",
    href: "/config/tipos-de-trabajo",
    icon: IconTool,
    permissions: catalogManagePermissions("job-type"),
  },
  {
    name: "Procedimientos de operación",
    description: "Procedimientos operativos estándar referenciados en incidentes.",
    href: "/config/procedimientos-de-operacion",
    icon: IconClipboardList,
    permissions: catalogManagePermissions("operation-procedure"),
  },
  {
    name: "Daños potenciales",
    description: "Daños potenciales utilizados en observaciones rápidas y riesgos.",
    href: "/config/danos-potenciales",
    icon: IconAlertTriangle,
    permissions: catalogManagePermissions("potential-harm"),
  },
  {
    name: "Ejes de planta",
    description: "Ejes de planta (Shop Axis) asignados a incidentes.",
    href: "/config/ejes-de-planta",
    icon: IconCompass,
    permissions: catalogManagePermissions("shop-axis"),
  },
  {
    name: "Clasificaciones de trabajo",
    description: "Clasificaciones del trabajo ejecutado durante un incidente.",
    href: "/config/clasificaciones-de-trabajo",
    icon: IconListCheck,
    permissions: catalogManagePermissions("work-classification"),
  },
  {
    name: "Frecuencias de trabajo",
    description: "Frecuencias con las que se ejecuta una tarea en incidentes.",
    href: "/config/frecuencias-de-trabajo",
    icon: IconClock,
    permissions: catalogManagePermissions("work-frequency"),
  },
  {
    name: "Rangos de Yokoten",
    description: "Rangos de Yokoten asignados para la difusión de aprendizajes.",
    href: "/config/rangos-de-yokoten",
    icon: IconAward,
    permissions: catalogManagePermissions("yokoten-rank"),
  },
  {
    name: "Consecuencias de lesión",
    description: "Consecuencias de lesión asociadas a la evaluación de riesgos.",
    href: "/config/consecuencias-de-lesion",
    icon: IconHeartbeat,
    permissions: catalogManagePermissions("injury-consequence"),
  },
  {
    name: "Elementos de protección personal",
    description: "Elementos de protección personal (EPP) requeridos ante riesgos.",
    href: "/config/elementos-de-proteccion-personal",
    icon: IconShield,
    permissions: catalogManagePermissions("personal-protective-equipment"),
  },
  {
    name: "Programas corporativos de seguridad",
    description: "Programas corporativos de seguridad vinculados a peligros.",
    href: "/config/programas-corporativos-de-seguridad",
    icon: IconCertificate,
    permissions: catalogManagePermissions("corporate-safety-program"),
  },
];
