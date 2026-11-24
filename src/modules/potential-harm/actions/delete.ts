"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { PotentialHarm } from "@/modules/potential-harm/types";

export const deletePotentialHarm = async (id: number): Promise<ActionResponse<PotentialHarm>> => {
  if (!(await hasPermissions({ "potential-harm": ["delete"] }))) forbidden();

  try {
    const [riskCount, quickObservationCount] = await Promise.all([
      prisma.risk.count({ where: { potentialHarmId: id } }),
      prisma.quickObservation.count({ where: { potentialHarms: { some: { id } } } }),
    ]);

    if (riskCount + quickObservationCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el daño potencial porque está referenciado por riesgos u observaciones rápidas.",
          errors: [],
        },
      };
    }

    const potentialHarm = await prisma.potentialHarm.delete({
      where: { id },
    });

    revalidatePath("/config/danos-potenciales");
    revalidatePath("/observaciones-rapidas/nueva");

    return { success: true, data: potentialHarm };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el daño potencial",
        errors: [error],
      },
    };
  }
};
