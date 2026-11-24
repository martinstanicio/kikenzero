"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { YokotenRank } from "@/modules/yokoten-rank/types";

export const deleteYokotenRank = async (id: number): Promise<ActionResponse<YokotenRank>> => {
  if (!(await hasPermissions({ "yokoten-rank": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { yokotenRankId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el rango de yokoten porque está referenciado por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const yokotenRank = await prisma.yokotenRank.delete({
      where: { id },
    });

    revalidatePath("/config/rangos-de-yokoten");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: yokotenRank };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el rango de yokoten",
        errors: [error],
      },
    };
  }
};
