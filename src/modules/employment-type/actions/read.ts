"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  EmploymentType,
  EmploymentTypeVersion,
  EmploymentTypeWithCount,
} from "@/modules/employment-type/types";
import { toEmploymentType } from "@/modules/employment-type/util";

export const getEmploymentTypes = cache(async (): Promise<ActionResponse<EmploymentType[]>> => {
  if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

  try {
    const items = await prisma.employmentType.findMany({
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

        return [toEmploymentType(item.id, latestVersion)];
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return { success: true, data: activeItems };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los tipos de empleo",
        errors: [error],
      },
    };
  }
});

export const getEmploymentTypesWithCount = cache(
  async (): Promise<ActionResponse<EmploymentTypeWithCount[]>> => {
    if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

    try {
      const items = await prisma.employmentType.findMany({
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
              ...toEmploymentType(item.id, latestVersion),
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
          message: "Error al obtener los tipos de empleo",
          errors: [error],
        },
      };
    }
  },
);

export const getEmploymentType = cache(
  async (id: number): Promise<ActionResponse<EmploymentType>> => {
    if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.employmentType.findUnique({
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
          message: "Error al obtener el tipo de empleo",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toEmploymentType(item.id, latestVersion) };
  },
);

export const getEmploymentTypeVersions = cache(
  async (id: number): Promise<ActionResponse<EmploymentTypeVersion[]>> => {
    if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.employmentType.findUnique({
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
          message: "Error al obtener el historial de el tipo de empleo",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
