"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  WorkClassification,
  WorkClassificationVersion,
  WorkClassificationWithCount,
} from "@/modules/work-classification/types";
import { toWorkClassification } from "@/modules/work-classification/util";

export const getWorkClassifications = cache(
  async (): Promise<ActionResponse<WorkClassification[]>> => {
    if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

    try {
      const items = await prisma.workClassification.findMany({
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

          return [toWorkClassification(item.id, latestVersion)];
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las clasificaciones de trabajo",
          errors: [error],
        },
      };
    }
  },
);

export const getWorkClassificationsWithCount = cache(
  async (): Promise<ActionResponse<WorkClassificationWithCount[]>> => {
    if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

    try {
      const items = await prisma.workClassification.findMany({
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
              ...toWorkClassification(item.id, latestVersion),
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
          message: "Error al obtener las clasificaciones de trabajo",
          errors: [error],
        },
      };
    }
  },
);

export const getWorkClassification = cache(
  async (id: number): Promise<ActionResponse<WorkClassification>> => {
    if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.workClassification.findUnique({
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
          message: "Error al obtener la clasificación de trabajo",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toWorkClassification(item.id, latestVersion) };
  },
);

export const getWorkClassificationVersions = cache(
  async (id: number): Promise<ActionResponse<WorkClassificationVersion[]>> => {
    if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.workClassification.findUnique({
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
          message: "Error al obtener el historial de la clasificación de trabajo",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
