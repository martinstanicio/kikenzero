"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type Classification,
  type ClassificationForm,
  classificationFormSchema,
} from "@/modules/classification/types";

export const updateClassification = async (
  id: number,
  data: ClassificationForm,
): Promise<ActionResponse<Classification>> => {
  if (!(await hasPermissions({ classification: ["update"] }))) forbidden();

  try {
    const validated = classificationFormSchema.parse(data);

    const existing = await prisma.classification.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otra clasificación con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const classification = await prisma.classification.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/clasificaciones");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: classification };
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
        message: "Error al actualizar la clasificación",
        errors: [error],
      },
    };
  }
};
