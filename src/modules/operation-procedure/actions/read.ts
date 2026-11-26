"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  OperationProcedure,
  OperationProcedureVersion,
  OperationProcedureWithCount,
} from "@/modules/operation-procedure/types";
import { toOperationProcedure } from "@/modules/operation-procedure/util";

export const getOperationProcedures = cache(
  async (): Promise<ActionResponse<OperationProcedure[]>> => {
    if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

    try {
      const items = await prisma.operationProcedure.findMany({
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

          return [toOperationProcedure(item.id, latestVersion)];
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los procedimientos de operación",
          errors: [error],
        },
      };
    }
  },
);

export const getOperationProceduresWithCount = cache(
  async (): Promise<ActionResponse<OperationProcedureWithCount[]>> => {
    if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

    try {
      const items = await prisma.operationProcedure.findMany({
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
              ...toOperationProcedure(item.id, latestVersion),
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
          message: "Error al obtener los procedimientos de operación",
          errors: [error],
        },
      };
    }
  },
);

export const getOperationProcedure = cache(
  async (id: number): Promise<ActionResponse<OperationProcedure>> => {
    if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.operationProcedure.findUnique({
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
          message: "Error al obtener el procedimiento de operación",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toOperationProcedure(item.id, latestVersion) };
  },
);

export const getOperationProcedureVersions = cache(
  async (id: number): Promise<ActionResponse<OperationProcedureVersion[]>> => {
    if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.operationProcedure.findUnique({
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
          message: "Error al obtener el historial de el procedimiento de operación",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
