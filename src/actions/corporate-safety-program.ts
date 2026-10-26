"use server";

import { cacheTag, revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { CorporateSafetyProgram } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

const corporateSafetyProgramSchema = z.object({
  code: z.coerce
    .number()
    .int("El código debe ser un número entero")
    .positive("El código debe ser positivo"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type CorporateSafetyProgramFormData = z.infer<typeof corporateSafetyProgramSchema>;

export async function getCorporateSafetyPrograms(): Promise<
  ActionResponse<CorporateSafetyProgram[]>
> {
  "use cache";
  cacheTag("corporate-safety-programs");

  try {
    const items = await prisma.corporateSafetyProgram.findMany();

    return { success: true, data: items };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los programas corporativos de seguridad.",
        errors: [error],
      },
    };
  }
}

export async function createCorporateSafetyProgram(
  data: CorporateSafetyProgramFormData,
): Promise<ActionResponse<CorporateSafetyProgram>> {
  try {
    const validated = corporateSafetyProgramSchema.parse(data);
    const item = await prisma.corporateSafetyProgram.create({
      data: {
        code: validated.code,
        name: validated.name,
      },
    });
    updateTag("corporate-safety-programs");
    revalidatePath("/programas-seguridad");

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
        message: "Error al crear el programa corporativo de seguridad.",
        errors: [error],
      },
    };
  }
}

export async function updateCorporateSafetyProgram(
  id: number,
  data: CorporateSafetyProgramFormData,
): Promise<ActionResponse<CorporateSafetyProgram>> {
  try {
    const validated = corporateSafetyProgramSchema.parse(data);
    const item = await prisma.corporateSafetyProgram.update({
      where: { id },
      data: {
        code: validated.code,
        name: validated.name,
      },
    });
    updateTag("corporate-safety-programs");
    revalidatePath("/programas-seguridad");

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
        message: "Error al actualizar el programa corporativo de seguridad.",
        errors: [error],
      },
    };
  }
}

export async function deleteCorporateSafetyProgram(id: number): Promise<ActionResponse<null>> {
  try {
    await prisma.corporateSafetyProgram.delete({
      where: { id },
    });
    updateTag("corporate-safety-programs");
    revalidatePath("/programas-seguridad");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el programa corporativo de seguridad.",
        errors: [error],
      },
    };
  }
}
