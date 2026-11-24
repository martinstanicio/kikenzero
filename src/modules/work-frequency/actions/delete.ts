"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { WorkFrequency } from "@/modules/work-frequency/types";

export const deleteWorkFrequency = async (id: number): Promise<ActionResponse<WorkFrequency>> => {
  if (!(await hasPermissions({ "work-frequency": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { workFrequencyId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar la frecuencia de trabajo porque está referenciada por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const workFrequency = await prisma.workFrequency.delete({
      where: { id },
    });

    revalidatePath("/config/frecuencias-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: workFrequency };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la frecuencia de trabajo",
        errors: [error],
      },
    };
  }
};
