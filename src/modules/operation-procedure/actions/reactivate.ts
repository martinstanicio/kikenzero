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

export const reactivateOperationProcedure = async (
  id: number,
): Promise<ActionResponse<OperationProcedure>> => {
  if (!(await hasPermissions({ "operation-procedure": ["reactivate"] }))) forbidden();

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

        if (latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El registro ya se encuentra activo",
              errors: [],
            },
          };
        }

        const otherItems = await tx.operationProcedure.findMany({
          where: { id: { not: id } },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        });

        const hasDuplicate = otherItems.some(
          (item) => item.versions[0]?.active && item.versions[0].name === latestVersion.name,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe otro registro activo con el nombre "${latestVersion.name}".`,
              errors: [],
            },
          };
        }

        const reactivatedVersion = await tx.operationProcedureVersion.create({
          data: {
            operationProcedureId: id,
            name: latestVersion.name,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toOperationProcedure(id, reactivatedVersion),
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
        message: "Error al reactivar el procedimiento de operación",
        errors: [error],
      },
    };
  }
};
