"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { PotentialHarm } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

import { PotentialHarmForm, potentialHarmFormSchema } from "../types";

export async function updatePotentialHarm(
  id: number,
  data: PotentialHarmForm,
): Promise<ActionResponse<PotentialHarm>> {
  try {
    const validated = potentialHarmFormSchema.parse(data);
    const item = await prisma.potentialHarm.update({
      where: { id },
      data: {
        description: validated.description,
      },
    });
    updateTag("potential-harms");
    revalidatePath("/danos-potenciales");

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
        message: "Error al actualizar el daño potencial.",
        errors: [error],
      },
    };
  }
}
