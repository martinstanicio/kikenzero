"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  QuickObservationWithDetails,
  QuickObservationWithReporterPotentialHarm,
} from "@/modules/quick-observation/types";

export const getQuickObservations = cache(
  async (): Promise<ActionResponse<QuickObservationWithReporterPotentialHarm[]>> => {
    if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

    try {
      const canReview = await hasPermissions({ "quick-observation": ["review"] });

      const observations = await prisma.quickObservation.findMany({
        where: {
          deletedAt: null,
          ...(canReview ? {} : { status: "aprobado" }),
        },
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

export const getQuickObservation = cache(
  async (code: string): Promise<ActionResponse<QuickObservationWithDetails>> => {
    if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

    const canReview = await hasPermissions({ "quick-observation": ["review"] });

    let observation;

    try {
      observation = await prisma.quickObservation.findFirst({
        where: {
          code,
          deletedAt: null,
          ...(canReview ? {} : { status: "aprobado" }),
        },
        include: {
          reporter: true,
          department: true,
          potentialHarm: true,
          reviewer: true,
          deleter: true,
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la observación rápida",
          errors: [error],
        },
      };
    }

    if (!observation) notFound();

    return { success: true, data: observation };
  },
);
