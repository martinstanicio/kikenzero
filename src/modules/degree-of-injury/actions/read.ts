"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  DegreeOfInjury,
  DegreeOfInjuryVersion,
  DegreeOfInjuryWithCount,
} from "@/modules/degree-of-injury/types";
import { toDegreeOfInjury } from "@/modules/degree-of-injury/util";

export const getDegreeOfInjuries = cache(async (): Promise<ActionResponse<DegreeOfInjury[]>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

  try {
    const items = await prisma.degreeOfInjury.findMany({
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

        return [toDegreeOfInjury(item.id, latestVersion)];
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return { success: true, data: activeItems };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los grados de lesión",
        errors: [error],
      },
    };
  }
});

export const getDegreeOfInjuriesWithCount = cache(
  async (): Promise<ActionResponse<DegreeOfInjuryWithCount[]>> => {
    if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

    try {
      const items = await prisma.degreeOfInjury.findMany({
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
              ...toDegreeOfInjury(item.id, latestVersion),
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
          message: "Error al obtener los grados de lesión",
          errors: [error],
        },
      };
    }
  },
);

export const getDegreeOfInjury = cache(
  async (id: number): Promise<ActionResponse<DegreeOfInjury>> => {
    if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.degreeOfInjury.findUnique({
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
          message: "Error al obtener el grado de lesión",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toDegreeOfInjury(item.id, latestVersion) };
  },
);

export const getDegreeOfInjuryVersions = cache(
  async (id: number): Promise<ActionResponse<DegreeOfInjuryVersion[]>> => {
    if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.degreeOfInjury.findUnique({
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
          message: "Error al obtener el historial de el grado de lesión",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
