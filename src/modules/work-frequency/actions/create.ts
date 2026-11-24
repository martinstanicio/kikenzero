"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type WorkFrequency,
  type WorkFrequencyForm,
  workFrequencyFormSchema,
} from "@/modules/work-frequency/types";

export const createWorkFrequency = async (
  data: WorkFrequencyForm,
): Promise<ActionResponse<WorkFrequency>> => {
  if (!(await hasPermissions({ "work-frequency": ["create"] }))) forbidden();

  try {
    const validated = workFrequencyFormSchema.parse(data);

    const existing = await prisma.workFrequency.findFirst({
      where: { name: validated.name },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe una frecuencia de trabajo con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const workFrequency = await prisma.workFrequency.create({
      data: validated,
    });

    revalidatePath("/config/frecuencias-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: workFrequency };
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
        message: "Error al crear la frecuencia de trabajo",
        errors: [error],
      },
    };
  }
};
