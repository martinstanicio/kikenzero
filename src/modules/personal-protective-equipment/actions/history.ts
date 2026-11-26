"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { PersonalProtectiveEquipmentVersion } from "@/modules/personal-protective-equipment/types";

export const getPersonalProtectiveEquipmentVersions = cache(
  async (id: number): Promise<ActionResponse<PersonalProtectiveEquipmentVersion[]>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["history"] }))) forbidden();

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
