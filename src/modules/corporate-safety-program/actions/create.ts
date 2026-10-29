"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { CorporateSafetyProgram } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

import { CorporateSafetyProgramForm, corporateSafetyProgramFormSchema } from "../types";

export async function createCorporateSafetyProgram(
  data: CorporateSafetyProgramForm,
): Promise<ActionResponse<CorporateSafetyProgram>> {
  try {
    const validated = corporateSafetyProgramFormSchema.parse(data);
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
