"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { WorkClassification } from "@/modules/work-classification/types";

export const deleteWorkClassification = async (
  id: number,
): Promise<ActionResponse<WorkClassification>> => {
  if (!(await hasPermissions({ "work-classification": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { workClassificationId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar la clasificación de trabajo porque está referenciada por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const workClassification = await prisma.workClassification.delete({
      where: { id },
    });

    revalidatePath("/config/clasificaciones-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: workClassification };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la clasificación de trabajo",
        errors: [error],
      },
    };
  }
};
