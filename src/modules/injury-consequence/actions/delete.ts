"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { InjuryConsequence } from "@/modules/injury-consequence/types";

export const deleteInjuryConsequence = async (
  id: number,
): Promise<ActionResponse<InjuryConsequence>> => {
  if (!(await hasPermissions({ "injury-consequence": ["delete"] }))) forbidden();

  try {
    const riskCount = await prisma.risk.count({
      where: { consequenceId: id },
    });

    if (riskCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar la consecuencia de lesión porque está referenciada por uno o más riesgos.",
          errors: [],
        },
      };
    }

    const injuryConsequence = await prisma.injuryConsequence.delete({
      where: { id },
    });

    revalidatePath("/config/consecuencias-de-lesion");

    return { success: true, data: injuryConsequence };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la consecuencia de lesión",
        errors: [error],
      },
    };
  }
};
