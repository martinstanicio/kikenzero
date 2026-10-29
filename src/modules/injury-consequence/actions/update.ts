"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { InjuryConsequence } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

import { InjuryConsequenceForm, injuryConsequenceFormSchema } from "../types";

export async function updateInjuryConsequence(
  id: number,
  data: InjuryConsequenceForm,
): Promise<ActionResponse<InjuryConsequence>> {
  try {
    const validated = injuryConsequenceFormSchema.parse(data);
    const item = await prisma.injuryConsequence.update({
      where: { id },
      data: {
        description: validated.description,
      },
    });
    updateTag("injury-consequences");
    revalidatePath("/consecuencias-lesiones");

    return { success: true, data: item };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación.",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al actualizar la consecuencia / lesión.",
        errors: [error],
      },
    };
  }
}
