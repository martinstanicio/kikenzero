"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import {
  type OperationProcedure,
  type OperationProcedureForm,
  operationProcedureFormSchema,
} from "@/modules/operation-procedure/types";
import {
  hasOperationProcedureChanges,
  toOperationProcedure,
} from "@/modules/operation-procedure/util";

export const updateOperationProcedure = async (
  id: number,
  data: OperationProcedureForm,
): Promise<ActionResponse<OperationProcedure>> => {
  if (!(await hasPermissions({ "operation-procedure": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = operationProcedureFormSchema.parse(data);
    let hasChanges = false;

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
              message:
                "No se puede modificar el procedimiento de operación si se encuentra desactivado",
              errors: [],
            },
          };
        }

        if (!hasOperationProcedureChanges(latestVersion, validated)) {
          return {
            success: true,
            data: toOperationProcedure(id, latestVersion),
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
          (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe otro registro con el nombre "${validated.name}".`,
              errors: [],
            },
          };
        }

        const nextVersion = await tx.operationProcedureVersion.create({
          data: {
            operationProcedureId: id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        hasChanges = true;

        return {
          success: true,
          data: toOperationProcedure(id, nextVersion),
        };
      },
    );

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/procedimientos-de-operacion");
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/incidentes");
    }

    return result;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al actualizar el procedimiento de operación",
        errors: [error],
      },
    };
  }
};
