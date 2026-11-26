"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  PotentialHarm,
  PotentialHarmVersion,
  PotentialHarmWithCount,
} from "@/modules/potential-harm/types";
import { toPotentialHarm } from "@/modules/potential-harm/util";

export const getPotentialHarms = cache(async (): Promise<ActionResponse<PotentialHarm[]>> => {
  if (!(await hasPermissions({ "potential-harm": ["read"] }))) forbidden();

  try {
    const items = await prisma.potentialHarm.findMany({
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

        return [toPotentialHarm(item.id, latestVersion)];
      })
      .sort((a, b) => a.description.localeCompare(b.description));

    return { success: true, data: activeItems };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los daños potenciales",
        errors: [error],
      },
    };
  }
});

export const getPotentialHarmsWithCount = cache(
  async (): Promise<ActionResponse<PotentialHarmWithCount[]>> => {
    if (!(await hasPermissions({ "potential-harm": ["read"] }))) forbidden();

    try {
      const items = await prisma.potentialHarm.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          _count: {
            select: { quickObservations: true, risks: true },
          },
        },
      });

      const activeItems = items
        .flatMap((item) => {
          const latestVersion = item.versions[0];
          if (!latestVersion) return [];

          return [
            {
              ...toPotentialHarm(item.id, latestVersion),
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
          message: "Error al obtener los daños potenciales",
          errors: [error],
        },
      };
    }
  },
);

export const getPotentialHarm = cache(
  async (id: number): Promise<ActionResponse<PotentialHarm>> => {
    if (!(await hasPermissions({ "potential-harm": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.potentialHarm.findUnique({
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
          message: "Error al obtener el daño potencial",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toPotentialHarm(item.id, latestVersion) };
  },
);

export const getPotentialHarmVersions = cache(
  async (id: number): Promise<ActionResponse<PotentialHarmVersion[]>> => {
    if (!(await hasPermissions({ "potential-harm": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.potentialHarm.findUnique({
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
          message: "Error al obtener el historial de el daño potencial",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
