"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { CorporateSafetyProgram } from "@/modules/corporate-safety-program/types";

export const deleteCorporateSafetyProgram = async (
  id: number,
): Promise<ActionResponse<CorporateSafetyProgram>> => {
  if (!(await hasPermissions({ "corporate-safety-program": ["delete"] }))) forbidden();

  try {
    const hazardCount = await prisma.hazard.count({
      where: { safetyPrograms: { some: { id } } },
    });

    if (hazardCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el programa corporativo de seguridad porque está referenciado por uno o más peligros.",
          errors: [],
        },
      };
    }

    const program = await prisma.corporateSafetyProgram.delete({
      where: { id },
    });

    revalidatePath("/config/programas-corporativos-de-seguridad");

    return { success: true, data: program };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el programa corporativo de seguridad",
        errors: [error],
      },
    };
  }
};
