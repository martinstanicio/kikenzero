"use server";

import { cacheTag, revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { PotentialHarm } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

const potentialHarmSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La descripción es obligatoria")
    .max(255, "La descripción no puede superar los 255 caracteres"),
});

export type PotentialHarmFormData = z.infer<typeof potentialHarmSchema>;

export async function getPotentialHarms(): Promise<ActionResponse<PotentialHarm[]>> {
  "use cache";
  cacheTag("potential-harms");

  try {
    const items = await prisma.potentialHarm.findMany();

    return { success: true, data: items };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los daños potenciales.",
        errors: [error],
      },
    };
  }
}

export async function createPotentialHarm(
  data: PotentialHarmFormData,
): Promise<ActionResponse<PotentialHarm>> {
  try {
    const validated = potentialHarmSchema.parse(data);
    const item = await prisma.potentialHarm.create({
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
        message: "Error al crear el daño potencial.",
        errors: [error],
      },
    };
  }
}

export async function updatePotentialHarm(
  id: number,
  data: PotentialHarmFormData,
): Promise<ActionResponse<PotentialHarm>> {
  try {
    const validated = potentialHarmSchema.parse(data);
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

export async function deletePotentialHarm(id: number): Promise<ActionResponse<null>> {
  try {
    await prisma.potentialHarm.delete({
      where: { id },
    });
    updateTag("potential-harms");
    revalidatePath("/danos-potenciales");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el daño potencial.",
        errors: [error],
      },
    };
  }
}
