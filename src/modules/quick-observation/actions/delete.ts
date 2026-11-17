"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { QuickObservation } from "@/modules/quick-observation/types";

export const deleteQuickObservation = async (
  id: number,
): Promise<ActionResponse<QuickObservation>> => {
  if (!(await hasPermissions({ "quick-observation": ["delete"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const quickObservation = await prisma.quickObservation.update({
      where: { id, deletedAt: null, deletedBy: null },
      data: {
        deletedBy: Number(user.id),
        deletedAt: new Date(),
      },
    });

    revalidatePath("/observaciones-rapidas");

    return { success: true, data: quickObservation };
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
