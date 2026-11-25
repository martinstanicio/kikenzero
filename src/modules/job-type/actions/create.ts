"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { type JobType, type JobTypeForm, jobTypeFormSchema } from "@/modules/job-type/types";
import { toJobType } from "@/modules/job-type/util";

export const createJobType = async (data: JobTypeForm): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = jobTypeFormSchema.parse(data);

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<JobType>> => {
      const existingItems = await tx.jobType.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = existingItems.some(
        (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe el tipo de trabajo con el nombre "${validated.name}".`,
            errors: [],
          },
        };
      }

      const entity = await tx.jobType.create({ data: {} });
      const version = await tx.jobTypeVersion.create({
        data: {
          jobTypeId: entity.id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toJobType(entity.id, version),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/tipos-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return result;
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
