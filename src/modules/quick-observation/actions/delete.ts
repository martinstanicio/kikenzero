"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { QuickObservation } from "@/modules/quick-observation/types";

export const deleteQuickObservation = async (
  id: number,
  deletedBy: number,
): Promise<ActionResponse<QuickObservation>> => {
  if (!(await hasPermissions({ "quick-observation": ["delete"] }))) forbidden();

  try {
    const observation = await prisma.quickObservation.update({
      where: { id, deletedAt: null, deletedBy: null },
      data: {
        deletedBy,
        deletedAt: new Date(),
      },
    });

    revalidatePath("/observaciones-rapidas");

    return { success: true, data: observation };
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
