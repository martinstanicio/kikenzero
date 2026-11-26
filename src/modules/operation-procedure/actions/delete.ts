"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { OperationProcedure } from "@/modules/operation-procedure/types";
import { toOperationProcedure } from "@/modules/operation-procedure/util";

export const deleteOperationProcedure = async (
  id: number,
): Promise<ActionResponse<OperationProcedure>> => {
  if (!(await hasPermissions({ "operation-procedure": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<OperationProcedure>> => {
        const entity = await tx.operationProcedure.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
            _count: {
              select: { incidentVersions: true },
            },
          },
        });

        const latestVersion = entity?.versions[0];

        if (!entity || !latestVersion) {
          return {
            success: false,
            data: {
              message: "Registro no encontrado",
              errors: [],
            },
          };
        }

        const usageCount = entity._count.incidentVersions;

        if (usageCount > 0) {
          return {
            success: false,
            data: {
              message:
                "No se puede eliminar el procedimiento de operación porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.operationProcedureVersion.deleteMany({ where: { operationProcedureId: id } });
        await tx.operationProcedure.delete({ where: { id } });

        return {
          success: true,
          data: toOperationProcedure(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/procedimientos-de-operacion");
    revalidatePath("/incidentes/nuevo");

    return result;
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
