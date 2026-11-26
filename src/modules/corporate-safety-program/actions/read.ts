"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  CorporateSafetyProgram,
  CorporateSafetyProgramVersion,
  CorporateSafetyProgramWithCount,
} from "@/modules/corporate-safety-program/types";
import { toCorporateSafetyProgram } from "@/modules/corporate-safety-program/util";

export const getCorporateSafetyPrograms = cache(
  async (): Promise<ActionResponse<CorporateSafetyProgram[]>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

    try {
      const items = await prisma.corporateSafetyProgram.findMany({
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

          return [toCorporateSafetyProgram(item.id, latestVersion)];
        })
        .sort((a, b) => a.code - b.code);

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los programas corporativos de seguridad",
          errors: [error],
        },
      };
    }
  },
);

export const getCorporateSafetyProgramsWithCount = cache(
  async (): Promise<ActionResponse<CorporateSafetyProgramWithCount[]>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

    try {
      const items = await prisma.corporateSafetyProgram.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          _count: {
            select: { hazards: true },
          },
        },
      });

      const activeItems = items
        .flatMap((item) => {
          const latestVersion = item.versions[0];
          if (!latestVersion) return [];

          return [
            {
              ...toCorporateSafetyProgram(item.id, latestVersion),
              active: latestVersion.active,
              _count: item._count,
            },
          ];
        })
        .sort((a, b) => a.code - b.code);

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los programas corporativos de seguridad",
          errors: [error],
        },
      };
    }
  },
);

export const getCorporateSafetyProgram = cache(
  async (id: number): Promise<ActionResponse<CorporateSafetyProgram>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.corporateSafetyProgram.findUnique({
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
          message: "Error al obtener el programa corporativo de seguridad",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toCorporateSafetyProgram(item.id, latestVersion) };
  },
);

export const getCorporateSafetyProgramVersions = cache(
  async (id: number): Promise<ActionResponse<CorporateSafetyProgramVersion[]>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.corporateSafetyProgram.findUnique({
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
          message: "Error al obtener el historial de el programa corporativo de seguridad",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
