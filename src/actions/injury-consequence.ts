"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const injuryConsequenceSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La descripción es obligatoria")
    .max(255, "La descripción no puede superar los 255 caracteres"),
});

export type InjuryConsequenceFormData = z.infer<typeof injuryConsequenceSchema>;

export async function getInjuryConsequences() {
  try {
    const items = await prisma.injuryConsequence.findMany();

    return { success: true, data: items };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las consecuencias / lesiones.",
        errors: [error],
      },
    };
  }
}

export async function createInjuryConsequence(data: InjuryConsequenceFormData) {
  try {
    const validated = injuryConsequenceSchema.parse(data);
    const item = await prisma.injuryConsequence.create({
      data: {
        description: validated.description,
      },
    });
    revalidatePath("/consecuencias-lesiones");

    return { success: true, data: item };
  } catch (error) {
    if (error instanceof z.ZodError)
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación.",
          errors: error.issues,
        },
      };

    return {
      success: false,
      data: {
        message: "Error al crear la consecuencia / lesión.",
        errors: [error],
      },
    };
  }
}

export async function updateInjuryConsequence(
  id: number,
  data: InjuryConsequenceFormData,
) {
  try {
    const validated = injuryConsequenceSchema.parse(data);
    const item = await prisma.injuryConsequence.update({
      where: { id },
      data: {
        description: validated.description,
      },
    });
    revalidatePath("/consecuencias-lesiones");

    return { success: true, data: item };
  } catch (error) {
    if (error instanceof z.ZodError)
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación.",
          errors: error.issues,
        },
      };

    return {
      success: false,
      data: {
        message: "Error al actualizar la consecuencia / lesión.",
        errors: [error],
      },
    };
  }
}

export async function deleteInjuryConsequence(id: number) {
  try {
    await prisma.injuryConsequence.delete({
      where: { id },
    });
    revalidatePath("/consecuencias-lesiones");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la consecuencia / lesión.",
        errors: [error],
      },
    };
  }
}
