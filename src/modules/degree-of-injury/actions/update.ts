"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type DegreeOfInjury,
  type DegreeOfInjuryForm,
  degreeOfInjuryFormSchema,
} from "@/modules/degree-of-injury/types";

export const updateDegreeOfInjury = async (
  id: number,
  data: DegreeOfInjuryForm,
): Promise<ActionResponse<DegreeOfInjury>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["update"] }))) forbidden();

  try {
    const validated = degreeOfInjuryFormSchema.parse(data);

    const existing = await prisma.degreeOfInjury.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otro grado de lesión con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const degreeOfInjury = await prisma.degreeOfInjury.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/grados-de-lesion");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: degreeOfInjury };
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
        message: "Error al actualizar el grado de lesión",
        errors: [error],
      },
    };
  }
};
