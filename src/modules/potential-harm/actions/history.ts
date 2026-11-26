"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { PotentialHarmVersion } from "@/modules/potential-harm/types";

export const getPotentialHarmVersions = cache(
  async (id: number): Promise<ActionResponse<PotentialHarmVersion[]>> => {
    if (!(await hasPermissions({ "potential-harm": ["history"] }))) forbidden();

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
