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
  IconUsers,
} from "@tabler/icons-react";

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
  {
    name: "Departamentos",
    description: "Departamentos de la planta asociados a incidentes y observaciones.",
    href: "/config/departamentos",
    icon: IconBuilding,
    permissions: { department: ["read"] },
  },
  {
    name: "Clasificaciones",
    description: "Clasificaciones disponibles para categorizar incidentes.",
    href: "/config/clasificaciones",
    icon: IconCategory,
    permissions: { classification: ["read"] },
  },
  {
    name: "Grados de lesión",
    description: "Niveles de grado de lesión registrados en incidentes.",
    href: "/config/grados-de-lesion",
    icon: IconFirstAidKit,
    permissions: { "degree-of-injury": ["read"] },
  },
  {
    name: "Tipos de empleo",
    description: "Modalidades de empleo de las personas involucradas en incidentes.",
    href: "/config/tipos-de-empleo",
    icon: IconBriefcase,
    permissions: { "employment-type": ["read"] },
  },
  {
    name: "Personas externas",
    description: "Catálogo de personas externas a la planta (contratistas, visitas, etc.).",
    href: "/config/personas-externas",
    icon: IconUsers,
    permissions: { "external-person": ["read"] },
  },
  {
    name: "Tipos de trabajo",
    description: "Tipos de trabajo realizados al momento de un incidente.",
    href: "/config/tipos-de-trabajo",
    icon: IconTool,
    permissions: { "job-type": ["read"] },
  },
  {
    name: "Procedimientos de operación",
    description: "Procedimientos operativos estándar referenciados en incidentes.",
    href: "/config/procedimientos-de-operacion",
    icon: IconClipboardList,
    permissions: { "operation-procedure": ["read"] },
  },
  {
    name: "Daños potenciales",
    description: "Daños potenciales utilizados en observaciones rápidas y riesgos.",
    href: "/config/danos-potenciales",
    icon: IconAlertTriangle,
    permissions: { "potential-harm": ["read"] },
  },
  {
    name: "Ejes de planta",
    description: "Ejes de planta (Shop Axis) asignados a incidentes.",
    href: "/config/ejes-de-planta",
    icon: IconCompass,
    permissions: { "shop-axis": ["read"] },
  },
  {
    name: "Clasificaciones de trabajo",
    description: "Clasificaciones del trabajo ejecutado durante un incidente.",
    href: "/config/clasificaciones-de-trabajo",
    icon: IconListCheck,
    permissions: { "work-classification": ["read"] },
  },
  {
    name: "Frecuencias de trabajo",
    description: "Frecuencias con las que se ejecuta una tarea en incidentes.",
    href: "/config/frecuencias-de-trabajo",
    icon: IconClock,
    permissions: { "work-frequency": ["read"] },
  },
  {
    name: "Rangos de Yokoten",
    description: "Rangos de Yokoten asignados para la difusión de aprendizajes.",
    href: "/config/rangos-de-yokoten",
    icon: IconAward,
    permissions: { "yokoten-rank": ["read"] },
  },
  {
    name: "Consecuencias de lesión",
    description: "Consecuencias de lesión asociadas a la evaluación de riesgos.",
    href: "/config/consecuencias-de-lesion",
    icon: IconHeartbeat,
    permissions: { "injury-consequence": ["read"] },
  },
  {
    name: "Elementos de protección personal",
    description: "Elementos de protección personal (EPP) requeridos ante riesgos.",
    href: "/config/elementos-de-proteccion-personal",
    icon: IconShield,
    permissions: { "personal-protective-equipment": ["read"] },
  },
  {
    name: "Programas corporativos de seguridad",
    description: "Programas corporativos de seguridad vinculados a peligros.",
    href: "/config/programas-corporativos-de-seguridad",
    icon: IconCertificate,
    permissions: { "corporate-safety-program": ["read"] },
  },
];
