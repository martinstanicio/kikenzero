"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { EmploymentType } from "@/modules/employment-type/types";

export const deleteEmploymentType = async (id: number): Promise<ActionResponse<EmploymentType>> => {
  if (!(await hasPermissions({ "employment-type": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { employmentTypeId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el tipo de empleo porque está referenciado por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const employmentType = await prisma.employmentType.delete({
      where: { id },
    });

    revalidatePath("/config/tipos-de-empleo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: employmentType };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el tipo de empleo",
        errors: [error],
      },
    };
  }
};
