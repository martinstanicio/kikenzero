"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  PersonalProtectiveEquipment,
  PersonalProtectiveEquipmentVersion,
  PersonalProtectiveEquipmentWithCount,
} from "@/modules/personal-protective-equipment/types";
import { toPersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/util";

export const getPersonalProtectiveEquipments = cache(
  async (): Promise<ActionResponse<PersonalProtectiveEquipment[]>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

    try {
      const items = await prisma.personalProtectiveEquipment.findMany({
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

          return [toPersonalProtectiveEquipment(item.id, latestVersion)];
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los elementos de protección personal",
          errors: [error],
        },
      };
    }
  },
);

export const getPersonalProtectiveEquipmentsWithCount = cache(
  async (): Promise<ActionResponse<PersonalProtectiveEquipmentWithCount[]>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

    try {
      const items = await prisma.personalProtectiveEquipment.findMany({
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
              ...toPersonalProtectiveEquipment(item.id, latestVersion),
              active: latestVersion.active,
              _count: item._count,
            },
          ];
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      return { success: true, data: activeItems };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los elementos de protección personal",
          errors: [error],
        },
      };
    }
  },
);

export const getPersonalProtectiveEquipment = cache(
  async (id: number): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.personalProtectiveEquipment.findUnique({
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
          message: "Error al obtener el elemento de protección personal",
          errors: [error],
        },
      };
    }

    const latestVersion = item?.versions[0];
    if (!item || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toPersonalProtectiveEquipment(item.id, latestVersion) };
  },
);

export const getPersonalProtectiveEquipmentVersions = cache(
  async (id: number): Promise<ActionResponse<PersonalProtectiveEquipmentVersion[]>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.personalProtectiveEquipment.findUnique({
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
          message: "Error al obtener el historial de el elemento de protección personal",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
