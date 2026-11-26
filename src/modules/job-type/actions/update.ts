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
import { hasJobTypeChanges, toJobType } from "@/modules/job-type/util";

export const updateJobType = async (
  id: number,
  data: JobTypeForm,
): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = jobTypeFormSchema.parse(data);
    let hasChanges = false;

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<JobType>> => {
      const latestVersion = await tx.jobTypeVersion.findFirst({
        where: { jobTypeId: id },
        orderBy: LATEST_VERSION_ORDER_BY,
      });

      if (!latestVersion) {
        return {
          success: false,
          data: {
            message: "Registro no encontrado",
            errors: [],
          },
        };
      }

      if (!latestVersion.active) {
        return {
          success: false,
          data: {
            message: "No se puede modificar el tipo de trabajo si se encuentra desactivado",
            errors: [],
          },
        };
      }

      if (!hasJobTypeChanges(latestVersion, validated)) {
        return {
          success: true,
          data: toJobType(id, latestVersion),
        };
      }

      const otherItems = await tx.jobType.findMany({
        where: { id: { not: id } },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = otherItems.some(
        (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe otro registro con el nombre "${validated.name}".`,
            errors: [],
          },
        };
      }

      const nextVersion = await tx.jobTypeVersion.create({
        data: {
          jobTypeId: id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      hasChanges = true;

      return {
        success: true,
        data: toJobType(id, nextVersion),
      };
    });

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/tipos-de-trabajo");
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/incidentes");
    }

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
        message: "Error al actualizar el tipo de trabajo",
        errors: [error],
      },
    };
  }
};
