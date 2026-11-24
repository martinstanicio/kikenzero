"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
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
        department: true,
        potentialHarms: true,
        reviewer: { include: { roles: true } },
        deleter: { include: { roles: true } },
      },
    });

    revalidatePath("/observaciones-rapidas");

    return { success: true, data: observation };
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
