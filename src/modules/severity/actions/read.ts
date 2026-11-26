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
          incidentVersions: {
            select: { incidentId: true },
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
            _count: {
              incidents: new Set(item.incidentVersions.map((v) => v.incidentId)).size,
            },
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
      const [items, incidents] = await Promise.all([
        prisma.severity.findMany({
          orderBy: { id: "asc" },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        }),
        prisma.incident.findMany({
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
              select: {
                title: true,
                incidentDateTime: true,
                severityId: true,
                active: true,
              },
            },
          },
        }),
      ]);

      const latestIncidentBySeverity = new Map<
        number,
        { id: number; title: string; incidentDateTime: Date }
      >();

      for (const incident of incidents) {
        const latestVersion = incident.versions[0];
        if (!latestVersion || !latestVersion.active) continue;

        const existing = latestIncidentBySeverity.get(latestVersion.severityId);
        if (!existing || latestVersion.incidentDateTime > existing.incidentDateTime) {
          latestIncidentBySeverity.set(latestVersion.severityId, {
            id: incident.id,
            title: latestVersion.title,
            incidentDateTime: latestVersion.incidentDateTime,
          });
        }
      }

      const severitiesWithLatestIncident = items.flatMap((item) => {
        const latestVersion = item.versions[0];
        if (!latestVersion || !latestVersion.active) return [];

        const latestIncident = latestIncidentBySeverity.get(item.id);

        return [
          {
            ...toSeverity(item.id, latestVersion),
            incidents: latestIncident ? [latestIncident] : [],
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
