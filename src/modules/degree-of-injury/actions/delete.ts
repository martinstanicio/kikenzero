"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { DegreeOfInjury } from "@/modules/degree-of-injury/types";

export const deleteDegreeOfInjury = async (id: number): Promise<ActionResponse<DegreeOfInjury>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { degreeOfInjuryId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el grado de lesión porque está referenciado por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const degreeOfInjury = await prisma.degreeOfInjury.delete({
      where: { id },
    });

    revalidatePath("/config/grados-de-lesion");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: degreeOfInjury };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el grado de lesión",
        errors: [error],
      },
    };
  }
};
