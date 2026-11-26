"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  Department,
  DepartmentVersion,
  DepartmentWithCount,
} from "@/modules/department/types";
import { toDepartment } from "@/modules/department/util";

export const getDepartments = cache(async (): Promise<ActionResponse<Department[]>> => {
  if (!(await hasPermissions({ department: ["read"] }))) forbidden();

  try {
    const items = await prisma.department.findMany({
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

        return [toDepartment(item.id, latestVersion)];
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return { success: true, data: activeItems };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los departamentos",
        errors: [error],
      },
    };
  }
});

export const getDepartmentsWithCount = cache(
  async (): Promise<ActionResponse<DepartmentWithCount[]>> => {
    if (!(await hasPermissions({ department: ["read"] }))) forbidden();

    try {
      const items = await prisma.department.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          incidentVersions: {
            select: { incidentId: true },
          },
          _count: {
            select: { quickObservations: true },
          },
        },
      });

      const activeItems = items
        .flatMap((item) => {
          const latestVersion = item.versions[0];
          if (!latestVersion) return [];

          return [
            {
              ...toDepartment(item.id, latestVersion),
              active: latestVersion.active,
              _count: {
                incidents: new Set(item.incidentVersions.map((v) => v.incidentId)).size,
                quickObservations: item._count.quickObservations,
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
          message: "Error al obtener los departamentos",
          errors: [error],
        },
      };
    }
  },
);

export const getDepartment = cache(async (id: number): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["read"] }))) forbidden();

  let item;

  try {
    item = await prisma.department.findUnique({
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
        message: "Error al obtener el departamento",
        errors: [error],
      },
    };
  }

  const latestVersion = item?.versions[0];
  if (!item || !latestVersion || !latestVersion.active) notFound();

  return { success: true, data: toDepartment(item.id, latestVersion) };
});

export const getDepartmentVersions = cache(
  async (id: number): Promise<ActionResponse<DepartmentVersion[]>> => {
    if (!(await hasPermissions({ department: ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.department.findUnique({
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
          message: "Error al obtener el historial de el departamento",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
