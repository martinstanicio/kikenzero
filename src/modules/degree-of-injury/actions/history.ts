"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { DegreeOfInjuryVersion } from "@/modules/degree-of-injury/types";

export const getDegreeOfInjuryVersions = cache(
  async (id: number): Promise<ActionResponse<DegreeOfInjuryVersion[]>> => {
    if (!(await hasPermissions({ "degree-of-injury": ["history"] }))) forbidden();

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
