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
import { toOperationProcedure } from "@/modules/operation-procedure/util";

export const createOperationProcedure = async (
  data: OperationProcedureForm,
): Promise<ActionResponse<OperationProcedure>> => {
  if (!(await hasPermissions({ "operation-procedure": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = operationProcedureFormSchema.parse(data);

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<OperationProcedure>> => {
        const existingItems = await tx.operationProcedure.findMany({
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        });

        const hasDuplicate = existingItems.some(
          (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe el procedimiento de operación con el nombre "${validated.name}".`,
              errors: [],
            },
          };
        }

        const entity = await tx.operationProcedure.create({ data: {} });
        const version = await tx.operationProcedureVersion.create({
          data: {
            operationProcedureId: entity.id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toOperationProcedure(entity.id, version),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/procedimientos-de-operacion");
    revalidatePath("/incidentes/nuevo");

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
        message: "Error al crear el procedimiento de operación",
        errors: [error],
      },
    };
  }
};
