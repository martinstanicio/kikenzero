"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { OperationProcedure } from "@/modules/operation-procedure/types";
import { toOperationProcedure } from "@/modules/operation-procedure/util";

export const deactivateOperationProcedure = async (
  id: number,
): Promise<ActionResponse<OperationProcedure>> => {
  if (!(await hasPermissions({ "operation-procedure": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<OperationProcedure>> => {
        const latestVersion = await tx.operationProcedureVersion.findFirst({
          where: { operationProcedureId: id },
          orderBy: LATEST_VERSION_ORDER_BY,
        });

        if (!latestVersion) {
          return {
            success: false,
            data: {
              message: "Registro no encontrado",
              errors: [],
            },
          };
        }

        if (!latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El registro ya se encuentra desactivado",
              errors: [],
            },
          };
        }

        const deactivatedVersion = await tx.operationProcedureVersion.create({
          data: {
            operationProcedureId: id,
            name: latestVersion.name,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toOperationProcedure(id, deactivatedVersion),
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
        message: "Error al desactivar el procedimiento de operación",
        errors: [error],
      },
    };
  }
};
