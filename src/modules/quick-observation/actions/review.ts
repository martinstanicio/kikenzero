"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_INCLUDE } from "@/lib/util";
import { hasCurrentActionOrigin } from "@/modules/action/util";
import { toDepartment } from "@/modules/department/util";
import { toPotentialHarm } from "@/modules/potential-harm/util";
import type {
  QuickObservationStatus,
  QuickObservationWithDetails,
} from "@/modules/quick-observation/types";

export const reviewQuickObservation = async (
  id: number,
  status: QuickObservationStatus,
  reviewNotes?: string | null,
): Promise<ActionResponse<QuickObservationWithDetails>> => {
  if (!(await hasPermissions({ "quick-observation": ["review"] }))) forbidden();

  const trimmedNotes = reviewNotes?.trim() || null;

  if (status === "rechazado" && !trimmedNotes) {
    return {
      success: false,
      data: {
        message: "Debe indicar el motivo del rechazo.",
        errors: [],
      },
    };
  }

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.quickObservation.findUnique({
          where: { id },
          select: { deletedAt: true },
        });

        if (!existing) return { status: "not_found" as const };
        if (existing.deletedAt) return { status: "deleted" as const };

        if (status === "rechazado" && (await hasCurrentActionOrigin({ quickObservationId: id }))) {
          return { status: "protected" as const };
        }

        const observation = await tx.quickObservation.update({
          where: { id, deletedAt: null },
          data: {
            status,
            reviewedAt: new Date(),
            reviewedBy: Number(user.id),
            reviewNotes: trimmedNotes,
          },
          include: {
            creator: { include: { roles: true } },
            department: { include: LATEST_VERSION_INCLUDE },
            potentialHarms: { include: LATEST_VERSION_INCLUDE },
            reviewer: { include: { roles: true } },
            deleter: { include: { roles: true } },
            attachments: true,
          },
        });

        return { status: "updated" as const, observation };
      },
      { isolationLevel: "Serializable" },
    );

    if (result.status === "not_found") {
      return {
        success: false,
        data: {
          message: "Observación rápida no encontrada",
          errors: [],
        },
      };
    }

    if (result.status === "deleted") {
      return {
        success: false,
        data: {
          message: "Una observación eliminada no puede ser aprobada ni rechazada",
          errors: [],
        },
      };
    }

    if (result.status === "protected") {
      return {
        success: false,
        data: {
          message: "No se puede rechazar una observación rápida vinculada a una acción vigente",
          errors: [],
        },
      };
    }

    const observation = result.observation;

    const latestDepartmentVersion = observation.department.versions[0];

    const mappedObservation: QuickObservationWithDetails = {
      ...observation,
      department: latestDepartmentVersion
        ? toDepartment(observation.department.id, latestDepartmentVersion)
        : { id: observation.department.id, name: "" },
      potentialHarms: observation.potentialHarms.flatMap((harm) => {
        const latestVersion = harm.versions[0];
        if (!latestVersion) return [];

        return [toPotentialHarm(harm.id, latestVersion)];
      }),
    };

    revalidatePath("/observaciones-rapidas");
    revalidatePath(`/observaciones-rapidas/${id}`);
    revalidatePath("/");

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
  reviewNotes?: string | null,
): Promise<ActionResponse<QuickObservationWithDetails>> => {
  return reviewQuickObservation(id, "aprobado", reviewNotes);
};

export const rejectQuickObservation = async (
  id: number,
  reviewNotes?: string | null,
): Promise<ActionResponse<QuickObservationWithDetails>> => {
  return reviewQuickObservation(id, "rechazado", reviewNotes);
};
