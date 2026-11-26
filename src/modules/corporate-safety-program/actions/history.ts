"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { CorporateSafetyProgramVersion } from "@/modules/corporate-safety-program/types";

export const getCorporateSafetyProgramVersions = cache(
  async (id: number): Promise<ActionResponse<CorporateSafetyProgramVersion[]>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["history"] }))) forbidden();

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
