"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type CorporateSafetyProgram,
  type CorporateSafetyProgramForm,
  corporateSafetyProgramFormSchema,
} from "@/modules/corporate-safety-program/types";

export const updateCorporateSafetyProgram = async (
  id: number,
  data: CorporateSafetyProgramForm,
): Promise<ActionResponse<CorporateSafetyProgram>> => {
  if (!(await hasPermissions({ "corporate-safety-program": ["update"] }))) forbidden();

  try {
    const validated = corporateSafetyProgramFormSchema.parse(data);

    const existingCode = await prisma.corporateSafetyProgram.findFirst({
      where: {
        code: validated.code,
        id: { not: id },
      },
    });

    if (existingCode) {
      return {
        success: false,
        data: {
          message: `Ya existe otro programa corporativo de seguridad con el código "${validated.code}".`,
          errors: [],
        },
      };
    }

    const program = await prisma.corporateSafetyProgram.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/programas-corporativos-de-seguridad");

    return { success: true, data: program };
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
        message: "Error al actualizar el programa corporativo de seguridad",
        errors: [error],
      },
    };
  }
};
