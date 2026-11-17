"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { Severity } from "@/modules/severity/types";

export const deleteSeverity = async (id: number): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { severityId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar la severidad permanentemente porque está referenciada por uno o más incidentes. Puede marcarla como inactiva.",
          errors: [],
        },
      };
    }

    const severity = await prisma.severity.delete({
      where: { id },
    });

    revalidatePath("/config/severidad");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/");

    return { success: true, data: severity };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la severidad",
        errors: [error],
      },
    };
  }
};
