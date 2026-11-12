"use server";
import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";

export const markQuickObservationAsReviewed = async (
  id: number,
): Promise<ActionResponse<QuickObservationWithDetails>> => {
  if (!(await hasPermissions({ "quick-observation": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const observation = await prisma.quickObservation.update({
      where: { id },
      data: {
        reviewedAt: new Date(),
        reviewedBy: Number(user.id),
      },
      include: {
        reporter: true,
        department: true,
        potentialHarm: true,
        reviewer: true,
        deleter: true,
      },
    });

    revalidatePath("/observaciones-rapidas");

    return { success: true, data: observation };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al actualizar la observación rápida",
        errors: [error],
      },
    };
  }
};
