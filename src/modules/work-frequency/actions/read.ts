"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  WorkFrequency,
  WorkFrequencyVersion,
  WorkFrequencyWithCount,
} from "@/modules/work-frequency/types";
import { toWorkFrequency } from "@/modules/work-frequency/util";

export const getWorkFrequencies = cache(async (): Promise<ActionResponse<WorkFrequency[]>> => {
  if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

  try {
    const items = await prisma.workFrequency.findMany({
      include: {
        versions: {
          orderBy: LATEST_VERSION_ORDER_BY,
          take: 1,
        },
      },
    });

    const activeItems = items
      .flatMap((item) => {
        const latestVersion = item.versions[0];
        if (!latestVersion || !latestVersion.active) return [];

        return [toWorkFrequency(item.id, latestVersion)];
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return { success: true, data: activeItems };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las frecuencias de trabajo",
        errors: [error],
      },
    };
  }
});

export const getWorkFrequenciesWithCount = cache(
  async (): Promise<ActionResponse<WorkFrequencyWithCount[]>> => {
    if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

    try {
      const items = await prisma.workFrequency.findMany({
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

      const activeItems = items
        .flatMap((item) => {
          const latestVersion = item.versions[0];
          if (!latestVersion) return [];

          return [
            {
              ...toWorkFrequency(item.id, latestVersion),
              active: latestVersion.active,
              _count: {
                incidents: new Set(item.incidentVersions.map((v) => v.incidentId)).size,
              },
            },
          ];
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las frecuencias de trabajo",
          errors: [error],
        },
      };
    }
  },
);

export const getWorkFrequency = cache(
  async (id: number): Promise<ActionResponse<WorkFrequency>> => {
    if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.workFrequency.findUnique({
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
          message: "Error al obtener la frecuencia de trabajo",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toWorkFrequency(item.id, latestVersion) };
  },
);

export const getWorkFrequencyVersions = cache(
  async (id: number): Promise<ActionResponse<WorkFrequencyVersion[]>> => {
    if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.workFrequency.findUnique({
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
          message: "Error al obtener el historial de la frecuencia de trabajo",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
