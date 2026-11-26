"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { WorkClassificationVersion } from "@/modules/work-classification/types";

export const getWorkClassificationVersions = cache(
  async (id: number): Promise<ActionResponse<WorkClassificationVersion[]>> => {
    if (!(await hasPermissions({ "work-classification": ["history"] }))) forbidden();

    let item;

    try {
      item = await prisma.workClassification.findUnique({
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
          message: "Error al obtener el historial de la clasificación de trabajo",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item.versions };
  },
);
