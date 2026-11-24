"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type EmploymentType,
  type EmploymentTypeForm,
  employmentTypeFormSchema,
} from "@/modules/employment-type/types";

export const updateEmploymentType = async (
  id: number,
  data: EmploymentTypeForm,
): Promise<ActionResponse<EmploymentType>> => {
  if (!(await hasPermissions({ "employment-type": ["update"] }))) forbidden();

  try {
    const validated = employmentTypeFormSchema.parse(data);

    const existing = await prisma.employmentType.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otro tipo de empleo con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const employmentType = await prisma.employmentType.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/tipos-de-empleo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: employmentType };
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
        message: "Error al actualizar el tipo de empleo",
        errors: [error],
      },
    };
  }
};
