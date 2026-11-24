"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type InjuryConsequence,
  type InjuryConsequenceForm,
  injuryConsequenceFormSchema,
} from "@/modules/injury-consequence/types";

export const updateInjuryConsequence = async (
  id: number,
  data: InjuryConsequenceForm,
): Promise<ActionResponse<InjuryConsequence>> => {
  if (!(await hasPermissions({ "injury-consequence": ["update"] }))) forbidden();

  try {
    const validated = injuryConsequenceFormSchema.parse(data);

    const existing = await prisma.injuryConsequence.findFirst({
      where: {
        description: validated.description,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otra consecuencia de lesión con la descripción "${validated.description}".`,
          errors: [],
        },
      };
    }

    const injuryConsequence = await prisma.injuryConsequence.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/consecuencias-de-lesion");

    return { success: true, data: injuryConsequence };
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
        message: "Error al actualizar la consecuencia de lesión",
        errors: [error],
      },
    };
  }
};
