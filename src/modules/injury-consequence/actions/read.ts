"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  InjuryConsequence,
  InjuryConsequenceVersion,
  InjuryConsequenceWithCount,
} from "@/modules/injury-consequence/types";
import { toInjuryConsequence } from "@/modules/injury-consequence/util";

export const getInjuryConsequences = cache(
  async (): Promise<ActionResponse<InjuryConsequence[]>> => {
    if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

    try {
      const items = await prisma.injuryConsequence.findMany({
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

          return [toInjuryConsequence(item.id, latestVersion)];
        })
        .sort((a, b) => a.description.localeCompare(b.description));

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las consecuencias de lesión",
          errors: [error],
        },
      };
    }
  },
);

export const getInjuryConsequencesWithCount = cache(
  async (): Promise<ActionResponse<InjuryConsequenceWithCount[]>> => {
    if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

    try {
      const items = await prisma.injuryConsequence.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          _count: {
            select: { risks: true },
          },
        },
      });

      const activeItems = items
        .flatMap((item) => {
          const latestVersion = item.versions[0];
          if (!latestVersion) return [];

          return [
            {
              ...toInjuryConsequence(item.id, latestVersion),
              active: latestVersion.active,
              _count: item._count,
            },
          ];
        })
        .sort((a, b) => a.description.localeCompare(b.description));

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las consecuencias de lesión",
          errors: [error],
        },
      };
    }
  },
);

export const getInjuryConsequence = cache(
  async (id: number): Promise<ActionResponse<InjuryConsequence>> => {
    if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.injuryConsequence.findUnique({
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
          message: "Error al obtener la consecuencia de lesión",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toInjuryConsequence(item.id, latestVersion) };
  },
);

export const getInjuryConsequenceVersions = cache(
  async (id: number): Promise<ActionResponse<InjuryConsequenceVersion[]>> => {
    if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.injuryConsequence.findUnique({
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
          message: "Error al obtener el historial de la consecuencia de lesión",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
