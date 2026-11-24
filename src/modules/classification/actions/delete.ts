"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { Classification } from "@/modules/classification/types";

export const deleteClassification = async (id: number): Promise<ActionResponse<Classification>> => {
  if (!(await hasPermissions({ classification: ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { classifications: { some: { id } } },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar la clasificación porque está referenciada por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const classification = await prisma.classification.delete({
      where: { id },
    });

    revalidatePath("/config/clasificaciones");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: classification };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la clasificación",
        errors: [error],
      },
    };
  }
};
