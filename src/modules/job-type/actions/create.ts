"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type JobType, type JobTypeForm, jobTypeFormSchema } from "@/modules/job-type/types";

export const createJobType = async (data: JobTypeForm): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["create"] }))) forbidden();

  try {
    const validated = jobTypeFormSchema.parse(data);

    const existing = await prisma.jobType.findFirst({
      where: { name: validated.name },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe un tipo de trabajo con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const jobType = await prisma.jobType.create({
      data: validated,
    });

    revalidatePath("/config/tipos-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: jobType };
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
        message: "Error al crear el tipo de trabajo",
        errors: [error],
      },
    };
  }
};
