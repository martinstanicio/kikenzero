"use server";

import { forbidden } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { QuickObservationWithReporterPotentialHarm } from "@/modules/quick-observation/types";

export const getQuickObservations = cache(
  async (): Promise<ActionResponse<QuickObservationWithReporterPotentialHarm[]>> => {
    if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

    try {
      const observations = await prisma.quickObservation.findMany({
        where: { deletedAt: null },
        include: {
          reporter: true,
          department: true,
          potentialHarm: true,
          reviewer: true,
          deleter: true,
        },
        orderBy: [
          {
            reviewedAt: "asc",
          },
          {
            createdAt: "desc",
          },
        ],
      });

      return { success: true, data: observations };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las observaciones rápidas",
          errors: [error],
        },
      };
    }
  },
);
