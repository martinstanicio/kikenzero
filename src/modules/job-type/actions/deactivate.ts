"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { JobType } from "@/modules/job-type/types";
import { toJobType } from "@/modules/job-type/util";

export const deactivateJobType = async (id: number): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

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
            message: "El registro ya se encuentra desactivado",
            errors: [],
          },
        };
      }

      const deactivatedVersion = await tx.jobTypeVersion.create({
        data: {
          jobTypeId: id,
          name: latestVersion.name,
          active: false,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toJobType(id, deactivatedVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/tipos-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar el tipo de trabajo",
        errors: [error],
      },
    };
  }
};
