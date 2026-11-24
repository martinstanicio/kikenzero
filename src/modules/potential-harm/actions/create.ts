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

export const createPotentialHarm = async (
  data: PotentialHarmForm,
): Promise<ActionResponse<PotentialHarm>> => {
  if (!(await hasPermissions({ "potential-harm": ["create"] }))) forbidden();

  try {
    const validated = potentialHarmFormSchema.parse(data);

    const existing = await prisma.potentialHarm.findFirst({
      where: { description: validated.description },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe un daño potencial con la descripción "${validated.description}".`,
          errors: [],
        },
      };
    }

    const potentialHarm = await prisma.potentialHarm.create({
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
        message: "Error al crear el daño potencial",
        errors: [error],
      },
    };
  }
};
