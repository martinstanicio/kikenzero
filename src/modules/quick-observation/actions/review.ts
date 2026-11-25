"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { toDepartment } from "@/modules/department/util";
import { toPotentialHarm } from "@/modules/potential-harm/util";
import type {
  QuickObservationStatus,
  QuickObservationWithDetails,
} from "@/modules/quick-observation/types";

export const reviewQuickObservation = async (
  id: number,
  status: QuickObservationStatus,
): Promise<ActionResponse<QuickObservationWithDetails>> => {
  if (!(await hasPermissions({ "quick-observation": ["review"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const existing = await prisma.quickObservation.findUnique({
      where: { id },
      select: { deletedAt: true },
    });

    if (!existing) {
      return {
        success: false,
        data: {
          message: "Observación rápida no encontrada",
          errors: [],
        },
      };
    }

    if (existing.deletedAt) {
      return {
        success: false,
        data: {
          message: "Una observación eliminada no puede ser aprobada ni rechazada",
          errors: [],
        },
      };
    }

    const observation = await prisma.quickObservation.update({
      where: { id, deletedAt: null },
      data: {
        status,
        reviewedAt: new Date(),
        reviewedBy: Number(user.id),
      },
      include: {
        creator: { include: { roles: true } },
        department: {
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        },
        potentialHarms: {
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        },
        reviewer: { include: { roles: true } },
        deleter: { include: { roles: true } },
      },
    });

    const latestDepartmentVersion = observation.department.versions[0];

    const mappedObservation: QuickObservationWithDetails = {
      ...observation,
      department: latestDepartmentVersion
        ? toDepartment(observation.department.id, latestDepartmentVersion)
        : { id: observation.department.id, code: "", name: "" },
      potentialHarms: observation.potentialHarms.flatMap((harm) => {
        const latestVersion = harm.versions[0];
        if (!latestVersion) return [];

        return [toPotentialHarm(harm.id, latestVersion)];
      }),
    };

    revalidatePath("/observaciones-rapidas");

    return { success: true, data: mappedObservation };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al revisar la observación rápida",
        errors: [error],
      },
    };
  }
};

export const approveQuickObservation = async (
  id: number,
): Promise<ActionResponse<QuickObservationWithDetails>> => {
  return reviewQuickObservation(id, "aprobado");
};

export const rejectQuickObservation = async (
  id: number,
): Promise<ActionResponse<QuickObservationWithDetails>> => {
  return reviewQuickObservation(id, "rechazado");
};
