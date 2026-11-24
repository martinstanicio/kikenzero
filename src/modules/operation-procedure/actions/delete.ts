"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { OperationProcedure } from "@/modules/operation-procedure/types";

export const deleteOperationProcedure = async (
  id: number,
): Promise<ActionResponse<OperationProcedure>> => {
  if (!(await hasPermissions({ "operation-procedure": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { operationProcedureId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el procedimiento de operación porque está referenciado por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const operationProcedure = await prisma.operationProcedure.delete({
      where: { id },
    });

    revalidatePath("/config/procedimientos-de-operacion");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: operationProcedure };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el procedimiento de operación",
        errors: [error],
      },
    };
  }
};
