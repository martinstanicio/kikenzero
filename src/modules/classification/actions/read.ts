"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  Classification,
  ClassificationVersion,
  ClassificationWithCount,
} from "@/modules/classification/types";
import { toClassification } from "@/modules/classification/util";

export const getClassifications = cache(async (): Promise<ActionResponse<Classification[]>> => {
  if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

  try {
    const items = await prisma.classification.findMany({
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

        return [toClassification(item.id, latestVersion)];
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return { success: true, data: activeItems };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las clasificaciones",
        errors: [error],
      },
    };
  }
});

export const getClassificationsWithCount = cache(
  async (): Promise<ActionResponse<ClassificationWithCount[]>> => {
    if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

    try {
      const items = await prisma.classification.findMany({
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
              ...toClassification(item.id, latestVersion),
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
          message: "Error al obtener las clasificaciones",
          errors: [error],
        },
      };
    }
  },
);

export const getClassification = cache(
  async (id: number): Promise<ActionResponse<Classification>> => {
    if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.classification.findUnique({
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
          message: "Error al obtener la clasificación",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toClassification(item.id, latestVersion) };
  },
);

export const getClassificationVersions = cache(
  async (id: number): Promise<ActionResponse<ClassificationVersion[]>> => {
    if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.classification.findUnique({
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
          message: "Error al obtener el historial de la clasificación",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
