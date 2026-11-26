"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  Severity,
  SeverityVersion,
  SeverityWithCount,
  SeverityWithLatestIncident,
} from "@/modules/severity/types";
import { toSeverity } from "@/modules/severity/util";

export const getSeverities = cache(async (): Promise<ActionResponse<Severity[]>> => {
  if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

  try {
    const items = await prisma.severity.findMany({
      orderBy: { id: "asc" },
      include: {
        versions: {
          orderBy: LATEST_VERSION_ORDER_BY,
          take: 1,
        },
      },
    });

    const activeItems = items.flatMap((item) => {
      const latestVersion = item.versions[0];
      if (!latestVersion || !latestVersion.active) return [];

      return [toSeverity(item.id, latestVersion)];
    });

    return { success: true, data: activeItems };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las severidades",
        errors: [error],
      },
    };
  }
});

export const getSeveritiesWithCount = cache(
  async (): Promise<ActionResponse<SeverityWithCount[]>> => {
    if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

    try {
      const items = await prisma.severity.findMany({
        orderBy: { id: "asc" },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          _count: {
            select: { incidents: true },
          },
        },
      });

      const severities = items.flatMap((item) => {
        const latestVersion = item.versions[0];
        if (!latestVersion) return [];

        return [
          {
            ...toSeverity(item.id, latestVersion),
            active: latestVersion.active,
            _count: item._count,
          },
        ];
      });

      return { success: true, data: severities };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las severidades",
          errors: [error],
        },
      };
    }
  },
);

export const getSeverity = cache(async (id: number): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

  let item;

  try {
    item = await prisma.severity.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: LATEST_VERSION_ORDER_BY,
          take: 1,
        },
      },
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener la severidad",
        errors: [error],
      },
    };
  }

  const latestVersion = item?.versions[0];
  if (!item || !latestVersion || !latestVersion.active) notFound();

  return { success: true, data: toSeverity(item.id, latestVersion) };
});

export const getSeverityVersions = cache(
  async (id: number): Promise<ActionResponse<SeverityVersion[]>> => {
    if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.severity.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            include: {
              updater: true,
            },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el historial de la severidad",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);

export const getSeveritiesWithLatestIncident = cache(
  async (): Promise<ActionResponse<SeverityWithLatestIncident[]>> => {
    if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

    try {
      const items = await prisma.severity.findMany({
        orderBy: { id: "asc" },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          incidents: {
            where: { deletedAt: null },
            orderBy: { incidentDateTime: "desc" },
            take: 1,
            select: {
              id: true,
              title: true,
              incidentDateTime: true,
            },
          },
        },
      });

      const severitiesWithLatestIncident = items.flatMap((item) => {
        const latestVersion = item.versions[0];
        if (!latestVersion || !latestVersion.active) return [];

        return [
          {
            ...toSeverity(item.id, latestVersion),
            incidents: item.incidents,
          },
        ];
      });

      return { success: true, data: severitiesWithLatestIncident };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las estadísticas de severidad",
          errors: [error],
        },
      };
    }
  },
);
