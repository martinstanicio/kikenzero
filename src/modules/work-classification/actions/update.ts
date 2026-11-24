"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type WorkClassification,
  type WorkClassificationForm,
  workClassificationFormSchema,
} from "@/modules/work-classification/types";

export const updateWorkClassification = async (
  id: number,
  data: WorkClassificationForm,
): Promise<ActionResponse<WorkClassification>> => {
  if (!(await hasPermissions({ "work-classification": ["update"] }))) forbidden();

  try {
    const validated = workClassificationFormSchema.parse(data);

    const existing = await prisma.workClassification.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otra clasificación de trabajo con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const workClassification = await prisma.workClassification.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/clasificaciones-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: workClassification };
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
        message: "Error al actualizar la clasificación de trabajo",
        errors: [error],
      },
    };
  }
};
