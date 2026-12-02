"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { hasCurrentActionOrigin } from "@/modules/action/util";
import type { QuickObservation } from "@/modules/quick-observation/types";

export const deleteQuickObservation = async (
  id: number,
): Promise<ActionResponse<QuickObservation>> => {
  if (!(await hasPermissions({ "quick-observation": ["delete"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx) => {
        if (await hasCurrentActionOrigin(tx, { quickObservationId: id })) {
          return { success: false as const };
        }

        const quickObservation = await tx.quickObservation.update({
          where: { id, deletedAt: null, deletedBy: null },
          data: {
            deletedBy: Number(user.id),
            deletedAt: new Date(),
          },
        });

        return { success: true as const, data: quickObservation };
      },
      { isolationLevel: "Serializable" },
    );

    if (!result.success) {
      return {
        success: false,
        data: {
          message: "No se puede eliminar una observación rápida vinculada a una acción vigente",
          errors: [],
        },
      };
    }

    revalidatePath("/observaciones-rapidas");

    return { success: true, data: result.data };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la observación rápida",
        errors: [error],
      },
    };
  }
};
