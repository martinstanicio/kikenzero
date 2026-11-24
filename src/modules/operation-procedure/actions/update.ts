"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type OperationProcedure,
  type OperationProcedureForm,
  operationProcedureFormSchema,
} from "@/modules/operation-procedure/types";

export const updateOperationProcedure = async (
  id: number,
  data: OperationProcedureForm,
): Promise<ActionResponse<OperationProcedure>> => {
  if (!(await hasPermissions({ "operation-procedure": ["update"] }))) forbidden();

  try {
    const validated = operationProcedureFormSchema.parse(data);

    const existing = await prisma.operationProcedure.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otro procedimiento de operación con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const operationProcedure = await prisma.operationProcedure.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/procedimientos-de-operacion");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: operationProcedure };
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
