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

export const reactivateJobType = async (id: number): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["reactivate"] }))) forbidden();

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

      if (latestVersion.active) {
        return {
          success: false,
          data: {
            message: "El registro ya se encuentra activo",
            errors: [],
          },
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
        (item) => item.versions[0]?.active && item.versions[0].name === latestVersion.name,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe otro registro activo con el nombre "${latestVersion.name}".`,
            errors: [],
          },
        };
      }

      const reactivatedVersion = await tx.jobTypeVersion.create({
        data: {
          jobTypeId: id,
          name: latestVersion.name,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toJobType(id, reactivatedVersion),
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
        message: "Error al reactivar el tipo de trabajo",
        errors: [error],
      },
    };
  }
};
