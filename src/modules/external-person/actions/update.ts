"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type ExternalPerson,
  type ExternalPersonForm,
  externalPersonFormSchema,
} from "@/modules/external-person/types";

export const updateExternalPerson = async (
  id: number,
  data: ExternalPersonForm,
): Promise<ActionResponse<ExternalPerson>> => {
  if (!(await hasPermissions({ "external-person": ["update"] }))) forbidden();

  try {
    const validated = externalPersonFormSchema.parse(data);

    const externalPerson = await prisma.externalPerson.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/personas-externas");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: externalPerson };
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
        message: "Error al actualizar la persona externa",
        errors: [error],
      },
    };
  }
};
