"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type PotentialHarm,
  type PotentialHarmForm,
  potentialHarmFormSchema,
} from "@/modules/potential-harm/types";

export const updatePotentialHarm = async (
  id: number,
  data: PotentialHarmForm,
): Promise<ActionResponse<PotentialHarm>> => {
  if (!(await hasPermissions({ "potential-harm": ["update"] }))) forbidden();

  try {
    const validated = potentialHarmFormSchema.parse(data);

    const existing = await prisma.potentialHarm.findFirst({
      where: {
        description: validated.description,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otro daño potencial con la descripción "${validated.description}".`,
          errors: [],
        },
      };
    }

    const potentialHarm = await prisma.potentialHarm.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/danos-potenciales");
    revalidatePath("/observaciones-rapidas/nueva");

    return { success: true, data: potentialHarm };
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
        message: "Error al actualizar el daño potencial",
        errors: [error],
      },
    };
  }
};
